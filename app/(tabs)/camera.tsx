import axios from 'axios';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Backend ──────────────────────────────────────────────────────────────────

const BACKEND_URL = 'http://10.2.128.165:8000';

async function uploadImageToBackend(imageUri: string, scanType: string) {
  const formData = new FormData();
  formData.append('file', {
    uri: imageUri,
    name: `${scanType}_${Date.now()}.jpg`,
    type: 'image/jpeg',
  } as any);
  formData.append('scan_type', scanType);

  const response = await axios.post(`${BACKEND_URL}/upload/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 15000,
  });
  return response.data;
}

// ─── Types ────────────────────────────────────────────────────────────────────

type FlowType = 'finger_left' | 'finger_right' | 'palm';

// ─── Constants ────────────────────────────────────────────────────────────────

const FINGER_LABELS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
const FINGER_TARGET = 1;
const PALM_TARGET = 2; // 1 left + 1 right

// ─── Hand Icon ────────────────────────────────────────────────────────────────

function HandIcon({
  hand,
  activeFingerIndex,
  palmActive = false,
  captured = false,
  size = 48,
  // NEW: forceNeutral prevents any red/active colour on initial render
  forceNeutral = false,
}: {
  hand: 'left' | 'right';
  activeFingerIndex?: number;
  palmActive?: boolean;
  captured?: boolean;
  size?: number;
  forceNeutral?: boolean;
}) {
  const s = size / 48;
  const fw = 6 * s;
  const fh = [13, 15.5, 16.5, 14.5, 11.5].map((v) => v * s);
  const gap = 1.2 * s;
  const palmW = (5 * fw + 4 * gap) * 1.06;
  const palmH = 14 * s;
  const thumbDrop = 3 * s;
  const order = hand === 'left' ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4];

  // If forceNeutral, never show red or green — always grey
  const palmColor = forceNeutral
    ? '#d0d0d0'
    : palmActive
    ? '#e53935'
    : captured
    ? '#81c784'
    : '#d0d0d0';

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        {order.map((fi) => {
          const isActive = !palmActive && activeFingerIndex === fi;
          const col = forceNeutral
            ? '#d0d0d0'
            : isActive
            ? '#e53935'
            : captured
            ? '#81c784'
            : '#d0d0d0';
          return (
            <View
              key={fi}
              style={{
                width: fw,
                height: fh[fi],
                backgroundColor: col,
                borderTopLeftRadius: fw / 2,
                borderTopRightRadius: fw / 2,
                marginHorizontal: gap / 2,
                marginTop: fi === 0 ? thumbDrop : 0,
              }}
            />
          );
        })}
      </View>
      <View
        style={{
          width: palmW,
          height: palmH,
          backgroundColor: palmColor,
          borderBottomLeftRadius: 4 * s,
          borderBottomRightRadius: 4 * s,
        }}
      />
    </View>
  );
}

// ─── Mask overlays ────────────────────────────────────────────────────────────

function FingerMaskOverlay() {
  const BW = SCREEN_WIDTH * 0.7;
  const BH = SCREEN_HEIGHT * 0.5;
  const bx = (SCREEN_WIDTH - BW) / 2;
  const by = SCREEN_HEIGHT * 0.16;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={{ height: by, backgroundColor: 'rgba(0,0,0,0.55)' }} />
      <View style={{ flexDirection: 'row', height: BH }}>
        <View style={{ width: bx, backgroundColor: 'rgba(0,0,0,0.55)' }} />
        <View style={{ width: BW, height: BH, borderTopLeftRadius: BW / 2, borderTopRightRadius: BW / 2, borderWidth: 2.5, borderColor: '#8cc3c6' }} />
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} />
      </View>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} />
    </View>
  );
}

function PalmMaskOverlay() {
  const CS = SCREEN_WIDTH * 0.88;
  const r = CS / 2;
  const cy = SCREEN_HEIGHT / 2.5;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={{ height: cy - r, backgroundColor: 'rgba(0,0,0,0.55)' }} />
      <View style={{ flexDirection: 'row', height: CS }}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} />
        <View style={{ width: CS, height: CS, borderRadius: r, borderWidth: 2.5, borderColor: '#8cc3c6' }} />
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} />
      </View>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' }} />
    </View>
  );
}

// ─── Camera Capture Session ───────────────────────────────────────────────────

interface CaptureSessionProps {
  flow: FlowType;
  onDone: () => void;
  onClose: () => void;
}

function CaptureSession({ flow, onDone, onClose }: CaptureSessionProps) {
  const cameraRef = useRef<CameraView>(null);
  const [capturing, setCapturing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [fingerCounts, setFingerCounts] = useState<number[]>([0, 0, 0, 0, 0]);
  const [palmCounts, setPalmCounts] = useState<[number, number]>([0, 0]);

  const isPalm = flow === 'palm';

  // ── SWAPPED: finger_left flow now uses right-hand icon; finger_right uses left-hand icon ──
  const hand: 'left' | 'right' = flow === 'finger_left' ? 'right' : 'left';
  
  // For naming: use the button label (flow), not the visually displayed hand
  const nameHand: 'left' | 'right' = flow === 'finger_left' ? 'left' : flow === 'finger_right' ? 'right' : 'left';

  const currentFingerIndex = isPalm
    ? -1
    : fingerCounts.findIndex((c) => c < FINGER_TARGET);

  const currentPalmStep: 0 | 1 = palmCounts[0] < 1 ? 0 : 1;

  const totalDone = isPalm
    ? palmCounts[0] + palmCounts[1]
    : fingerCounts.reduce((a, b) => a + b, 0);
  const totalTarget = isPalm ? PALM_TARGET : FINGER_TARGET * 5;

  const currentCount = isPalm
    ? palmCounts[currentPalmStep]
    : currentFingerIndex >= 0 ? fingerCounts[currentFingerIndex] : FINGER_TARGET;

  const guideText = isPalm
    ? `${currentPalmStep === 0 ? 'Left' : 'Right'} palm — ${currentCount}/1`
    : currentFingerIndex >= 0
      ? `${FINGER_LABELS[currentFingerIndex]} — ${currentCount}/${FINGER_TARGET}`
      : 'All captured!';

  const handleCapture = async () => {
    if (!cameraRef.current || capturing || uploading) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1.0,
        base64: false,
        shutterSound: false,
      });
      if (!photo?.uri) throw new Error('No photo URI');
      setCapturing(false);
      setUploading(true);

      if (isPalm) {
        const palmHand = currentPalmStep === 0 ? 'left' : 'right';
        await uploadImageToBackend(photo.uri, `palm_${palmHand}`);
        const updated: [number, number] = [...palmCounts] as [number, number];
        updated[currentPalmStep] = updated[currentPalmStep] + 1;
        setPalmCounts(updated);
        setUploading(false);
        if (updated[0] >= 1 && updated[1] >= 1) {
          Alert.alert('Done ✓', 'Both palms captured!', [{ text: 'OK', onPress: onDone }]);
        }
      } else {
        const fi = currentFingerIndex;
        if (fi < 0) { setUploading(false); return; }
        await uploadImageToBackend(photo.uri, `finger_${nameHand}_${FINGER_LABELS[fi].toLowerCase()}`);
        const updated = [...fingerCounts];
        updated[fi] = updated[fi] + 1;
        setFingerCounts(updated);
        setUploading(false);
        if (updated.every((c) => c >= FINGER_TARGET)) {
          Alert.alert('Done ✓', `All fingers captured!`, [{ text: 'OK', onPress: onDone }]);
        }
      }
    } catch (e: any) {
      Alert.alert('Upload Failed', e?.response?.data?.detail ?? e?.message ?? 'Unknown error');
      setCapturing(false);
      setUploading(false);
    }
  };

  const renderFingerGuide = () => (
    <View style={camStyles.guideBox}>
      <View style={camStyles.fingerRow}>
        {[0, 1, 2, 3, 4].map((fi) => {
          const done = fingerCounts[fi] >= FINGER_TARGET;
          const active = fi === currentFingerIndex;
          return (
            <View key={fi} style={camStyles.fingerItem}>
              <HandIcon
                hand={hand}
                activeFingerIndex={active ? fi : undefined}
                captured={done}
                size={36}
              />
              <Text style={[
                camStyles.fingerCount,
                active && camStyles.fingerCountActive,
                done && camStyles.fingerCountDone,
              ]}>
                {done ? '✓' : `${fingerCounts[fi]}/${FINGER_TARGET}`}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={camStyles.guideText}>{guideText}</Text>
    </View>
  );

  const renderPalmGuide = () => (
    <View style={camStyles.guideBox}>
      <View style={camStyles.palmRow}>
        {(['left', 'right'] as const).map((h, idx) => {
          const cnt = palmCounts[idx];
          const done = cnt >= 1;
          const active = idx === currentPalmStep;
          return (
            <View key={h} style={[
              camStyles.palmItem,
              active && camStyles.palmItemActive,
              done && camStyles.palmItemDone,
            ]}>
              <HandIcon hand={h} palmActive={active && !done} captured={done} size={42} />
              <Text style={[camStyles.palmLabel, active && camStyles.palmLabelActive]}>
                {h === 'left' ? 'Left' : 'Right'}
              </Text>
              <Text style={[camStyles.fingerCount, done && camStyles.fingerCountDone, active && camStyles.fingerCountActive]}>
                {done ? '✓' : `${cnt}/1`}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={camStyles.guideText}>{guideText}</Text>
    </View>
  );

  return (
    <View style={StyleSheet.absoluteFill}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        facing="back"
        zoom={isPalm ? 0.2 : 0.45}
        autofocus="on"
        enableTorch={true}
      />

      {isPalm ? <PalmMaskOverlay /> : <FingerMaskOverlay />}

      {/* Top bar */}
      <View style={camStyles.topBar}>
        <TouchableOpacity onPress={onClose} style={camStyles.closeBtn}>
          <Text style={camStyles.closeBtnText}>✕</Text>
        </TouchableOpacity>
        <Text style={camStyles.topTitle}>
          {flow === 'finger_left' ? '🤚 Left Hand' : flow === 'finger_right' ? '✋ Right Hand' : '🖐️ Palm Scan'}
        </Text>
        <View style={camStyles.progressPill}>
          <Text style={camStyles.progressPillText}>{totalDone}/{totalTarget}</Text>
        </View>
      </View>

      {isPalm ? renderPalmGuide() : renderFingerGuide()}

      {/* Capture button */}
      <View style={camStyles.bottomBar}>
        <TouchableOpacity
          style={[camStyles.captureBtn, (capturing || uploading) && camStyles.captureBtnBusy]}
          onPress={handleCapture}
          disabled={capturing || uploading}
          activeOpacity={0.8}
        >
          <View style={camStyles.captureBtnInner} />
        </TouchableOpacity>
        <Text style={camStyles.captureHint}>
          {uploading ? 'Uploading…' : capturing ? 'Processing…' : 'Tap to capture'}
        </Text>
      </View>
    </View>
  );
}

// ─── Main Home Screen ─────────────────────────────────────────────────────────

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [activeFlow, setActiveFlow] = useState<FlowType | null>(null);

  const openFlow = async (flow: FlowType) => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('Permission Required', 'Camera access is needed for biometric capture.');
        return;
      }
    }
    setActiveFlow(flow);
  };

  if (activeFlow) {
    return (
      <CaptureSession
        flow={activeFlow}
        onDone={() => setActiveFlow(null)}
        onClose={() => setActiveFlow(null)}
      />
    );
  }

  return (
    <ScrollView style={home.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={home.header}>
        <Text style={home.headerTitle}>Biometric Capture</Text>
        <Text style={home.headerSub}>Fingerprint & Palm Recognition</Text>
      </View>

      <View style={home.content}>

        {/* ── Section: Fingerprint ── */}
        <Text style={home.sectionTitle}>Fingerprint Scan</Text>
        <Text style={home.sectionHint}>1 photo per finger · all 5 fingers per hand</Text>

        {/* ── Side-by-side Left + Right hand cards ── */}
        <View style={home.fingerRow}>
          {/* Left hand */}
          <TouchableOpacity style={home.fingerCard} onPress={() => openFlow('finger_left')} activeOpacity={0.85}>
            <HandIcon hand="left" size={54} forceNeutral />
            <Text style={home.fingerCardTitle}>Left Hand</Text>
            <Text style={home.fingerCardSub}>Thumb → Pinky</Text>
            <View style={home.dotsRow}>
              {FINGER_LABELS.map((l) => (
                <View key={l} style={home.dot} />
              ))}
            </View>
            <View style={home.fingerCountBadge}>
              <Text style={home.countBadgeNum}>5</Text>
              <Text style={home.countBadgeSub}>photos</Text>
            </View>
          </TouchableOpacity>

          {/* Right hand */}
          <TouchableOpacity style={home.fingerCard} onPress={() => openFlow('finger_right')} activeOpacity={0.85}>
            <HandIcon hand="right" size={54} forceNeutral />
            <Text style={home.fingerCardTitle}>Right Hand</Text>
            <Text style={home.fingerCardSub}>Thumb → Pinky</Text>
            <View style={home.dotsRow}>
              {FINGER_LABELS.map((l) => (
                <View key={l} style={home.dot} />
              ))}
            </View>
            <View style={home.fingerCountBadge}>
              <Text style={home.countBadgeNum}>5</Text>
              <Text style={home.countBadgeSub}>photos</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── Section: Palm ── */}
        <Text style={[home.sectionTitle, { marginTop: 28 }]}>Palm Scan</Text>
        <Text style={home.sectionHint}>1 photo each hand · left first, then right</Text>

        <TouchableOpacity style={home.card} onPress={() => openFlow('palm')} activeOpacity={0.85}>
          <View style={home.palmPair}>
            <View style={home.palmPairItem}>
              {/* forceNeutral so palm icons are grey on home screen */}
              <HandIcon hand="left" forceNeutral size={44} />
              <Text style={home.palmPairLabel}>Left</Text>
              <Text style={home.palmPairCount}>1/1</Text>
            </View>
            <Text style={home.palmPairArrow}>→</Text>
            <View style={home.palmPairItem}>
              <HandIcon hand="right" forceNeutral size={44} />
              <Text style={home.palmPairLabel}>Right</Text>
              <Text style={home.palmPairCount}>1/1</Text>
            </View>
          </View>
          <View style={home.cardRight}>
            <View style={[home.countBadge, { backgroundColor: '#eef7f8' }]}>
              <Text style={[home.countBadgeNum, { color: '#4a9fa3' }]}>2</Text>
              <Text style={[home.countBadgeSub, { color: '#7bbfc2' }]}>photos</Text>
            </View>
            <Text style={home.chevron}>›</Text>
          </View>
        </TouchableOpacity>

      </View>
    </ScrollView>
  );
}

// ─── Home Styles ──────────────────────────────────────────────────────────────

const home = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f3f0' },
  header: {
    backgroundColor: '#8cc3c6',
    paddingHorizontal: 22,
    paddingTop: 54,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTitle: { fontSize: 30, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },

  content: { paddingHorizontal: 18, paddingTop: 22 },

  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#222', marginBottom: 3 },
  sectionHint: { fontSize: 12, color: '#aaa', marginBottom: 12 },

  // Side-by-side finger cards row
  fingerRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  fingerCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: '#eae4dc',
    shadowColor: '#8cc3c6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  fingerCardTitle: { fontSize: 14, fontWeight: '700', color: '#2c2c2c', marginTop: 10, marginBottom: 2 },
  fingerCardSub: { fontSize: 11, color: '#aaa', marginBottom: 6 },
  fingerCountBadge: {
    marginTop: 10,
    backgroundColor: '#f0f9fa',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#eae4dc',
    shadowColor: '#8cc3c6',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardRight: { alignItems: 'center', marginLeft: 8, gap: 6 },

  dotsRow: { flexDirection: 'row', gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ddd' },

  countBadge: {
    backgroundColor: '#f0f9fa',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
  },
  countBadgeNum: { fontSize: 16, fontWeight: '800', color: '#8cc3c6', lineHeight: 18 },
  countBadgeSub: { fontSize: 9, color: '#aac8ca', fontWeight: '600' },
  chevron: { fontSize: 22, color: '#ccc', lineHeight: 24 },

  // Palm card inner
  palmPair: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  palmPairItem: { alignItems: 'center' },
  palmPairLabel: { fontSize: 11, fontWeight: '600', color: '#aaa', marginTop: 5 },
  palmPairCount: { fontSize: 10, color: '#ccc' },
  palmPairArrow: { fontSize: 18, color: '#c5dfe0', marginBottom: 12 },
});

// ─── Camera Session Styles ────────────────────────────────────────────────────

const camStyles = StyleSheet.create({
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 52, paddingHorizontal: 18, paddingBottom: 14,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  closeBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  topTitle: { color: '#fff', fontSize: 17, fontWeight: '700' },
  progressPill: {
    backgroundColor: 'rgba(140,195,198,0.9)',
    borderRadius: 12,
    paddingHorizontal: 11, paddingVertical: 5,
  },
  progressPillText: { color: '#fff', fontWeight: '800', fontSize: 13 },

  guideBox: {
    position: 'absolute',
    bottom: 130,
    left: 14, right: 14,
    backgroundColor: 'rgba(10,10,10,0.68)',
    borderRadius: 20,
    padding: 14,
    alignItems: 'center',
  },
  guideText: {
    color: '#fff', fontSize: 13, fontWeight: '600',
    textAlign: 'center', marginTop: 8, opacity: 0.9,
  },

  fingerRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  fingerItem: { alignItems: 'center', flex: 1 },
  fingerCount: { fontSize: 11, color: '#888', marginTop: 5, fontWeight: '600' },
  fingerCountActive: { color: '#8cc3c6' },
  fingerCountDone: { color: '#81c784' },

  palmRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    gap: 12,
  },
  palmItem: {
    flex: 1, alignItems: 'center',
    paddingVertical: 10, borderRadius: 14,
    borderWidth: 1.5, borderColor: 'transparent',
  },
  palmItemActive: { borderColor: '#8cc3c6', backgroundColor: 'rgba(140,195,198,0.12)' },
  palmItemDone: { borderColor: '#81c784', backgroundColor: 'rgba(129,199,132,0.1)' },
  palmLabel: { fontSize: 12, color: '#ccc', marginTop: 6, fontWeight: '600' },
  palmLabelActive: { color: '#8cc3c6' },

  bottomBar: {
    position: 'absolute', bottom: 20, left: 0, right: 0, alignItems: 'center',
  },
  captureBtn: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 3, borderColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    
  },
  captureBtnBusy: { opacity: 0.45 },
  captureBtnInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#fff' },
  captureHint: {
    color: 'rgba(255,255,255,0.65)', fontSize: 12,
    fontWeight: '600', marginTop: 8,
  },
});