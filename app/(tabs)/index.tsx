import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
      </View>

      <View style={styles.content}>
        {/* Capture Streak Card */}
        <View style={styles.section}>
          <View style={styles.largeCard}>
            <Text style={styles.cardLabel}>Capture Streak</Text>
            <Text style={styles.largeNumber}>127</Text>
            <Text style={styles.cardSubtext}>consecutive scans</Text>
          </View>
        </View>

        {/* Stats Cards - Quality & Level */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.cardLabel}>Capture Quality</Text>
            <Text style={styles.statNumber}>94%</Text>
            <View style={styles.progressBar}>
              <View style={styles.progressFill} />
            </View>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.cardLabel}>User Level</Text>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.cardSubtext}>2,450/5,000 XP</Text>
          </View>
        </View>

        {/* Upcoming Milestones */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Milestones</Text>
          <View style={styles.milestoneBox}>
            <View style={styles.milestoneItem}>
              <View style={styles.milestoneNumber}>
                <Text style={styles.milestoneNumberText}>1</Text>
              </View>
              <View style={styles.milestoneContent}>
                <Text style={styles.milestoneTitle}>500 Scans</Text>
                <Text style={styles.milestoneProgress}>447/500</Text>
              </View>
            </View>
            <View style={styles.milestoneItem}>
              <View style={styles.milestoneNumber}>
                <Text style={styles.milestoneNumberText}>2</Text>
              </View>
              <View style={styles.milestoneContent}>
                <Text style={styles.milestoneTitle}>Level 15</Text>
                <Text style={styles.milestoneProgress}>12/15</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Badges Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Badges</Text>
          <View style={styles.badgesContainer}>
            <View style={styles.badgeItem}>
              <View style={styles.badge}>
                <Text style={styles.badgeEmoji}>🏆</Text>
              </View>
              <Text style={styles.badgeLabel}>First Scan</Text>
            </View>
            <View style={styles.badgeItem}>
              <View style={styles.badge}>
                <Text style={styles.badgeEmoji}>⭐</Text>
              </View>
              <Text style={styles.badgeLabel}>Quality Star</Text>
            </View>
            <View style={styles.badgeItem}>
              <View style={styles.badge}>
                <Text style={styles.badgeEmoji}>🔥</Text>
              </View>
              <Text style={styles.badgeLabel}>On Fire</Text>
            </View>
            <View style={styles.badgeItem}>
              <View style={[styles.badge, styles.lockedBadge]}>
                <Text style={styles.badgeEmoji}>🔒</Text>
              </View>
              <Text style={styles.badgeLabel}>Locked</Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#faf8f6',
  },
  header: {
    backgroundColor: '#8cc3c6',
    paddingHorizontal: 20,
    paddingTop: 45,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0ebe4',
    shadowColor: '#8cc3c6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#8cc3c6',
    marginBottom: 5,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2c2c2c',
    marginBottom: 15,
  },
  largeCard: {
    backgroundColor: '#8cc3c6',
    borderRadius: 15,
    padding: 30,
    alignItems: 'center',
    shadowColor: '#8cc3c6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  largeNumber: {
    fontSize: 48,
    fontWeight: '700',
    color: '#fff',
    marginVertical: 10,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2c2c2c',
  },
  cardSubtext: {
    fontSize: 12,
    color: '#7a7a7a',
    marginTop: 5,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#f0ebe4',
    borderRadius: 4,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '94%',
    backgroundColor: '#8cc3c6',
    borderRadius: 4,
  },
  milestoneBox: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    borderWidth: 1,
    borderColor: '#f0ebe4',
    shadowColor: '#8cc3c6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  milestoneNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e0d1c9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  milestoneNumberText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2c2c2c',
  },
  milestoneContent: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2c2c2c',
    marginBottom: 4,
  },
  milestoneProgress: {
    fontSize: 12,
    color: '#999',
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  badgeItem: {
    width: '23%',
    alignItems: 'center',
    marginBottom: 20,
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e0d1c9',
  },
  lockedBadge: {
    opacity: 0.5,
    backgroundColor: '#f0f0f0',
  },
  badgeEmoji: {
    fontSize: 28,
  },
  badgeLabel: {
    fontSize: 11,
    color: '#7a7a7a',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
});