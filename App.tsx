import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Keyboard,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

// --- Interface Definition ---
interface MenuItem {
  id: string;
  name: string;
  description: string;
  course: 'Starter' | 'Main' | 'Dessert';
  price: string;
}

export default function App(): JSX.Element {
  // --- State for the form inputs ---
  const [dishName, setDishName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [course, setCourse] = useState<MenuItem['course'] | ''>('');
  const [price, setPrice] = useState<string>('');

  // --- State for the list of menu items ---
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedScreen, setSelectedScreen] = useState<'home' | 'add'>('home');

  // --- Predefined list of courses ---
  const courses: ReadonlyArray<MenuItem['course']> = ['Starter', 'Main', 'Dessert'];

  // --- Add a new menu item ---
  const addMenuItem = (): void => {
    if (!dishName.trim() || !description.trim() || !course || !price.trim()) {
      Alert.alert('Missing Fields', 'Please fill in all fields (Dish Name, Description, Course, and Price).');
      return;
    }

    const numericPrice = parseFloat(price.trim());
    if (isNaN(numericPrice) || numericPrice <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid positive price.');
      return;
    }

    Keyboard.dismiss();

    const newItem: MenuItem = {
      id: Date.now().toString(),
      name: dishName.trim(),
      description: description.trim(),
      course: course as MenuItem['course'],
      price: numericPrice.toFixed(2),
    };

    setMenuItems((prevItems) => [...prevItems, newItem]);
    setDishName('');
    setDescription('');
    setCourse('');
    setPrice('');
    setSelectedScreen('home');
  };

  // --- Render individual menu items ---
  const renderMenuItem = ({ item }: { item: MenuItem }): JSX.Element => (
    <View style={styles.menuItem}>
      <Text style={styles.menuTitle}>{item.name}</Text>
      <Text>{item.description}</Text>
      <Text>
        Course: <Text style={styles.boldText}>{item.course}</Text>
      </Text>
      <Text style={styles.menuPrice}>
        Price: <Text style={styles.boldText}>${item.price}</Text>
      </Text>
    </View>
  );

  // --- Add Screen ---
  if (selectedScreen === 'add') {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.header}>Add New Menu Item</Text>
        <StatusBar style="auto" />

        <TextInput
          style={styles.input}
          placeholder="Dish Name (e.g., Tiramisu)"
          value={dishName}
          onChangeText={setDishName}
          autoCorrect={false}
        />

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Description (e.g., Coffee-soaked ladyfingers with mascarpone)"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />

        <Text style={styles.label}>Select Course:</Text>
        <View style={styles.courseContainer}>
          {courses.map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setCourse(item)}
              style={[
                styles.courseButton,
                course === item && styles.courseButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.courseText,
                  course === item && styles.courseTextSelected,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Price (e.g., 15.99)"
          keyboardType="numeric"
          value={price}
          onChangeText={setPrice}
        />

        <View style={styles.buttonContainer}>
          <View style={{ flex: 1, marginRight: 5 }}>
            <Button
              title="✅ Save Item"
              onPress={addMenuItem}
              color="#4CAF50"
              disabled={!dishName || !description || !course || !price}
            />
          </View>
          <View style={{ flex: 1, marginLeft: 5 }}>
            <Button
              title="⬅️ Back to Menu"
              onPress={() => {
                Keyboard.dismiss();
                setSelectedScreen('home');
              }}
              color="#9E9E9E"
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // --- Home Screen ---
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Munch App</Text>
      <StatusBar style="auto" />

      <Text style={styles.subHeader}>
        Total Menu Items: <Text style={styles.boldText}>{menuItems.length}</Text>
      </Text>

      <FlatList
        data={menuItems}
        keyExtractor={(item) => item.id}
        renderItem={renderMenuItem}
        contentContainerStyle={menuItems.length === 0 ? styles.listContentEmpty : undefined}
        ListEmptyComponent={
          <View>
            <Text style={styles.emptyText}>No menu items added yet.</Text>
            <Text style={styles.emptyTextHint}>
              Tap the button below to add your first dish!
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setSelectedScreen('add')}
      >
        <Text style={styles.addButtonText}>+ Add Menu Item</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  subHeader: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#555',
  },
  boldText: {
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  label: {
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 5,
    fontSize: 16,
    color: '#333',
  },
  courseContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 10,
  },
  courseButton: {
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  courseButtonSelected: {
    backgroundColor: '#4CAF50',
  },
  courseText: {
    color: '#4CAF50',
    fontWeight: '600',
    fontSize: 14,
  },
  courseTextSelected: {
    color: '#fff',
  },
  menuItem: {
    backgroundColor: '#fff',
    borderColor: '#eee',
    borderRadius: 10,
    padding: 15,
    marginVertical: 6,
    elevation: 2, // for Android shadow
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 5,
    color: '#333',
  },
  menuPrice: {
    marginTop: 5,
    fontWeight: '700',
    color: '#006400',
  },
  addButton: {
    backgroundColor: '#2196F3',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 18,
  },
  buttonContainer: {
    marginTop: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 80,
    fontSize: 18,
    fontWeight: '500',
  },
  emptyTextHint: {
    textAlign: 'center',
    color: '#aaa',
    marginTop: 5,
    fontSize: 14,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});
