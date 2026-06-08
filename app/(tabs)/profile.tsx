import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function ProfileScreen() {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: 'John Doe',
    id: 'FP-2024-001',
    age: '28',
    gender: 'Male',
    dominantHand: 'Right',
    location: 'San Francisco, CA',
    mobileNumber: '+1 (555) 123-4567',
    dob: '1996-03-15',
  });

  const [editData, setEditData] = useState(profileData);

  const handleSave = () => {
    setProfileData(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData(profileData);
    setIsEditing(false);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <View style={styles.content}>
        {/* Avatar Section */}
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>JD</Text>
          </View>
          <Text style={styles.profileName}>{profileData.name}</Text>
          <Text style={styles.profileId}>{profileData.id}</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          {isEditing ? (
            <>
              {/* Editable Fields */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Name</Text>
                <TextInput
                  style={styles.input}
                  value={editData.name}
                  onChangeText={(text) => setEditData({ ...editData, name: text })}
                  placeholder="Enter name"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>ID</Text>
                <TextInput
                  style={styles.input}
                  value={editData.id}
                  onChangeText={(text) => setEditData({ ...editData, id: text })}
                  placeholder="Enter ID"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Date of Birth</Text>
                <TextInput
                  style={styles.input}
                  value={editData.dob}
                  onChangeText={(text) => setEditData({ ...editData, dob: text })}
                  placeholder="YYYY-MM-DD"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Age</Text>
                <TextInput
                  style={styles.input}
                  value={editData.age}
                  onChangeText={(text) => setEditData({ ...editData, age: text })}
                  placeholder="Enter age"
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Gender</Text>
                <TextInput
                  style={styles.input}
                  value={editData.gender}
                  onChangeText={(text) => setEditData({ ...editData, gender: text })}
                  placeholder="Male/Female/Other"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Dominant Hand</Text>
                <TextInput
                  style={styles.input}
                  value={editData.dominantHand}
                  onChangeText={(text) => setEditData({ ...editData, dominantHand: text })}
                  placeholder="Right/Left"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Location</Text>
                <TextInput
                  style={styles.input}
                  value={editData.location}
                  onChangeText={(text) => setEditData({ ...editData, location: text })}
                  placeholder="Enter location"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Mobile Number</Text>
                <TextInput
                  style={styles.input}
                  value={editData.mobileNumber}
                  onChangeText={(text) => setEditData({ ...editData, mobileNumber: text })}
                  placeholder="Enter phone number"
                  keyboardType="phone-pad"
                />
              </View>

              {/* Edit Action Buttons */}
              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSave}
                >
                  <Text style={styles.buttonText}>Save Changes</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={handleCancel}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              {/* View Mode */}
              <View style={styles.fieldDisplay}>
                <Text style={styles.fieldLabel}>Name</Text>
                <Text style={styles.fieldValue}>{profileData.name}</Text>
              </View>

              <View style={styles.fieldDisplay}>
                <Text style={styles.fieldLabel}>ID</Text>
                <Text style={styles.fieldValue}>{profileData.id}</Text>
              </View>

              <View style={styles.fieldDisplay}>
                <Text style={styles.fieldLabel}>Date of Birth</Text>
                <Text style={styles.fieldValue}>{profileData.dob}</Text>
              </View>

              <View style={styles.fieldDisplay}>
                <Text style={styles.fieldLabel}>Age</Text>
                <Text style={styles.fieldValue}>{profileData.age}</Text>
              </View>

              <View style={styles.fieldDisplay}>
                <Text style={styles.fieldLabel}>Gender</Text>
                <Text style={styles.fieldValue}>{profileData.gender}</Text>
              </View>

              <View style={styles.fieldDisplay}>
                <Text style={styles.fieldLabel}>Dominant Hand</Text>
                <Text style={styles.fieldValue}>{profileData.dominantHand}</Text>
              </View>

              <View style={styles.fieldDisplay}>
                <Text style={styles.fieldLabel}>Location</Text>
                <Text style={styles.fieldValue}>{profileData.location}</Text>
              </View>

              <View style={styles.fieldDisplay}>
                <Text style={styles.fieldLabel}>Mobile Number</Text>
                <Text style={styles.fieldValue}>{profileData.mobileNumber}</Text>
              </View>

              {/* View Mode Action Button */}
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => setIsEditing(true)}
              >
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </TouchableOpacity>
            </>
          )}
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
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#e0d1c9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2c2c2c',
    marginTop: 15,
  },
  profileId: {
    fontSize: 13,
    color: '#8cc3c6',
    fontWeight: '600',
    marginTop: 4,
  },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#f0ebe4',
    shadowColor: '#8cc3c6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8cc3c6',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0d1c9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#2c2c2c',
    backgroundColor: '#faf8f6',
  },
  fieldDisplay: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#8cc3c6',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2c2c2c',
  },
  buttonGroup: {
    marginTop: 20,
    gap: 10,
  },
  saveButton: {
    backgroundColor: '#8cc3c6',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  cancelBtn: {
    backgroundColor: '#f0ebe4',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#7a7a7a',
    fontSize: 14,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: '#8cc3c6',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 15,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
