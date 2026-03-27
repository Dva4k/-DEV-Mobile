import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type Note = {
  id: string;
  text: string;
  completed: boolean;
};

export default function App() {
  const [zametka, setZametka] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);


  const handleInput = () => {
    if (zametka.trim() === "") return;

    setNotes(prevNotes => [
      ...prevNotes,
      { id: Date.now().toString(), 
        text: zametka, 
        completed: false 
      }
    ]);
    setZametka('');
  };

  const saveNotes = async (notes: Note[]) => {
  try {
    await AsyncStorage.setItem('notes', JSON.stringify(notes));
  } catch (e) {
    console.log('Ошибка сохранения', e);
  }
};

const loadNotes = async () => {
  try {
    const savedNotes = await AsyncStorage.getItem('notes');
    if (savedNotes !== null) {
      setNotes(JSON.parse(savedNotes));
    }
  } catch (e) {
    console.log('Ошибка загрузки', e);
  }
};

  const deleteNote = (id: string) => {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
  };

  const toggleCompleted = (id: string) => {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === id ? { ...note, completed: !note.completed } : note
      )
    );
  };

      useEffect(() => {
        loadNotes();
      }, []);

      useEffect(() => {
        saveNotes(notes);
      }, [notes]);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Заметка:</Text>
      <TextInput
        style={styles.input}
        onChangeText={setZametka}
        value={zametka}
        placeholder="Сделать домашку на завтра"
      />
      <Pressable onPress={handleInput} style={styles.button}>
        <Text style={styles.buttonText}>Добавить</Text>
      </Pressable>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.noteRow}>
            <Text style={[styles.noteText, item.completed && styles.completed]}>
              {item.text}
            </Text>
            <View style={styles.buttons}>
              <Pressable onPress={() => toggleCompleted(item.id)} style={styles.actionButton}>
                <Text style={styles.actionText}>✅</Text>
              </Pressable>
              <Pressable onPress={() => deleteNote(item.id)} style={styles.actionButton}>
                <Text style={styles.actionText}>❌</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  input: { borderWidth: 1, borderColor: '#ff0000', padding: 10, borderRadius: 5, marginBottom: 15 },
  label: { marginBottom: 5, fontWeight: 'bold' },
  button: { backgroundColor: '#ff0000', padding: 10, borderRadius: 5, marginBottom: 20, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  noteRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  noteText: { flex: 1 },
  completed: { textDecorationLine: 'line-through', color: '#999' },
  buttons: { flexDirection: 'row' },
  actionButton: { marginLeft: 10, padding: 5 },
  actionText: { fontSize: 18 }
});