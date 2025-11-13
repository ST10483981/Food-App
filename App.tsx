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

  // --- Menu items and navigation ---
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedScreen, setSelectedScreen] = useState<'home' | 'add' | 'filter'>('home');

  // --- Filter & Search states ---
  const [selectedFilter, setSelectedFilter] = useState<MenuItem['course'] | 'All'>('All');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | ''>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const courses: ReadonlyArray<MenuItem['course']> = ['Starter', 'Main', 'Dessert'];

  // --- Add a new menu item ---
  const addMenuItem = (): void => {
    if (!dishName.trim() || !description.trim() || !course || !price.trim()) {
      Alert.alert('Missing Fields', 'Please fill in all fields.');
      return;
    }

    const numericPrice = parseFloat(price.trim());
    if (isNaN(numericPrice) || numericPrice <= 0) {
      Alert.alert('Invalid Price', 'Please enter a valid positive price.');
      return;
    }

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

  // --- Remove item ---
  const removeMenuItem = (id: string): void => {
    Alert.alert('Remove Dish', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Yes, Remove',
        style: 'destructive',
        onPress: () => {
          setMenuItems((prev) => prev.filter((i) => i.id !== id));
        },
      },
    ]);
  };

  // --- Filter + Search logic ---
  const getFilteredMenu = (): MenuItem[] => {
    let filtered = [...menuItems];

    // Filter by course
    if (selectedFilter !== 'All') {
      filtered = filtered.filter((item) => item.course === selectedFilter);
    }

    // Filter by search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query)
      );
    }

    // Sort by price
    if (sortOrder) {
      filtered.sort((a, b) =>
        sortOrder === 'asc'
          ? parseFloat(a.price) - parseFloat(b.price)
          : parseFloat(b.price) - parseFloat(a.price)
      );
    }

    return filtered;
  };

  // --- Render each menu item ---
  const renderMenuItem = ({ item }: { item: MenuItem }): JSX.Element => (
    <View style={styles.menuItem}>
      <View style={styles.menuHeaderRow}>
        <Text style={styles.menuTitle}>{item.name}</Text>
        <TouchableOpacity onPress={() => removeMenuItem(item.id)}>
          <Text style={styles.removeText}>🗑 Remove</Text>
        </TouchableOpacity>
      </View>
      <Text>{item.description}</Text>
      <Text>Course: <Text style={styles.boldText}>{item.course}</Text></Text>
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
          placeholder="Dish Name"
          value={dishName}
          onChangeText={setDishName}
        />

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Description"
          value={description}
          onChangeText={setDescription}
          multiline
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
            <Button title="✅ Save Item" onPress={addMenuItem} color="#4CAF50" />
          </View>
          <View style={{ flex: 1, marginLeft: 5 }}>
            <Button
              title="⬅️ Back"
              onPress={() => setSelectedScreen('home')}
              color="#9E9E9E"
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // --- Filter Screen ---
  if (selectedScreen === 'filter') {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.header}>Filter Menu</Text>

        <Text style={styles.label}>Filter by Course:</Text>
        <View style={styles.courseContainer}>
          {['All', ...courses].map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setSelectedFilter(item as MenuItem['course'] | 'All')}
              style={[
                styles.courseButton,
                selectedFilter === item && styles.courseButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.courseText,
                  selectedFilter === item && styles.courseTextSelected,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Sort by Price:</Text>
        <View style={styles.courseContainer}>
          {['asc', 'desc'].map((order) => (
            <TouchableOpacity
              key={order}
              onPress={() => setSortOrder(order as 'asc' | 'desc')}
              style={[
                styles.courseButton,
                sortOrder === order && styles.courseButtonSelected,
              ]}
            >
              <Text
                style={[
                  styles.courseText,
                  sortOrder === order && styles.courseTextSelected,
                ]}
              >
                {order === 'asc' ? 'Low → High' : 'High → Low'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.buttonContainer}>
          <View style={{ flex: 1, marginRight: 5 }}>
            <Button
              title="✅ Apply Filters"
              onPress={() => setSelectedScreen('home')}
              color="#4CAF50"
            />
          </View>
          <View style={{ flex: 1, marginLeft: 5 }}>
            <Button
              title="⬅️ Back"
              onPress={() => setSelectedScreen('home')}
              color="#9E9E9E"
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // --- Home Screen ---
  const filteredMenu = getFilteredMenu();

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Chef’s Menu</Text>
      <StatusBar style="auto" />

      {/* --- Search Bar --- */}
      <TextInput
        style={styles.searchInput}
        placeholder="🔍 Search dishes..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <Text style={styles.subHeader}>
        Showing: <Text style={styles.boldText}>{selectedFilter}</Text>{' '}
        | Sorted: <Text style={styles.boldText}>{sortOrder || 'None'}</Text>
      </Text>

      <FlatList
        data={filteredMenu}
        keyExtractor={(item) => item.id}
        renderItem={renderMenuItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No dishes found.</Text>
        }
      />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <TouchableOpacity
          style={[styles.addButton, { flex: 1, marginRight: 5 }]}
          onPress={() => setSelectedScreen('add')}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, { flex: 1, marginLeft: 5 }]}
          onPress={() => setSelectedScreen('filter')}
        >
          <Text style={styles.addButtonText}>🔍 Filter</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  header: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  subHeader: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 15,
    color: '#555',
  },
  boldText: { fontWeight: '700' },
  searchInput: {
    borderWidth: 1,
    borderColor: '#bbb',
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginBottom: 10,
    fontSize: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  label: {
    fontWeight: '700',
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  courseContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 10,
    flexWrap: 'wrap',
  },
  courseButton: {
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 15,
    margin: 5,
  },
  courseButtonSelected: { backgroundColor: '#4CAF50' },
  courseText: { color: '#4CAF50', fontWeight: '600' },
  courseTextSelected: { color: '#fff' },
  menuItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginVertical: 6,
    elevation: 2,
  },
  menuHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  menuTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  removeText: { color: '#E53935', fontWeight: '700', fontSize: 14 },
  menuPrice: { marginTop: 5, fontWeight: '700', color: '#006400' },
  addButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  filterButton: {
    backgroundColor: '#673AB7',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  buttonContainer: { marginTop: 20, flexDirection: 'row' },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 50,
    fontSize: 16,
  },
});
