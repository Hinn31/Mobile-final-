import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  Alert,
  StyleSheet,
} from "react-native";

type Student = {
  id: number;
  name: string;
  age: number;
  grade: number;
};

const StudentManager = () => {
  // ✅ 1. Mảng học sinh mẫu
  const [students, setStudents] = useState<Student[]>([
    { id: 1, name: "Thanh", age: 19, grade: 9 },
    { id: 2, name: "An", age: 18, grade: 7.5 },
    { id: 3, name: "Linh", age: 20, grade: 8.5 },
    { id: 4, name: "Huy", age: 17, grade: 6.5 },
    { id: 5, name: "Mai", age: 21, grade: 9.2 },
  ]);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [grade, setGrade] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  // 🟩 2. Thêm học sinh
  const addStudent = () => {
    if (!name || !age || !grade) {
      Alert.alert("⚠️ Nhập đầy đủ thông tin!");
      return;
    }

    const newStudent: Student = {
      id: students.length + 1,
      name,
      age: parseInt(age),
      grade: parseFloat(grade),
    };

    setStudents([...students, newStudent]);
    resetForm();
    Alert.alert("✅ Đã thêm học sinh mới!");
  };

  // 🟦 3. Sửa học sinh
  const startEdit = (student: Student) => {
    setEditingId(student.id);
    setName(student.name);
    setAge(student.age.toString());
    setGrade(student.grade.toString());
  };

  const updateStudent = () => {
    if (editingId === null) return;
    const updated = students.map((s) =>
      s.id === editingId
        ? { ...s, name, age: parseInt(age), grade: parseFloat(grade) }
        : s
    );
    setStudents(updated);
    setEditingId(null);
    resetForm();
    Alert.alert("✏️ Cập nhật thành công!");
  };

  // 🟥 4. Xóa học sinh (có confirm)
  const confirmDelete = (id: number) => {
    Alert.alert(
      "Xác nhận xóa",
      "Bạn có chắc muốn xóa học sinh này không?",
      [
        { text: "Hủy", style: "cancel" },
        { text: "Xóa", style: "destructive", onPress: () => deleteStudent(id) },
      ]
    );
  };

  const deleteStudent = (id: number) => {
    const deleted = students.find((s) => s.id === id);
    if (deleted) {
      setStudents(students.filter((s) => s.id !== id));
      Alert.alert("🗑️ Đã xóa", `Đã xóa học sinh ${deleted.name}`);
    }
  };

  // 🟨 5. Lọc học sinh theo điều kiện
  const filterStudents = () => {
    return students.filter(
      (s) =>
        s.age > 18 ||
        s.grade > 8 ||
        s.name.toLowerCase().includes(search.toLowerCase())
    );
  };

  // 🟧 6. Sắp xếp theo điểm
  const sortStudents = () => {
    const sorted = [...students].sort((a, b) => b.grade - a.grade);
    setStudents(sorted);
  };

  // 🟪 7. Đếm số học sinh điểm > 8
  const highScorers = students.filter((s) => s.grade >= 8).length;

  // 🧹 8. Reset form nhập
  const resetForm = () => {
    setName("");
    setAge("");
    setGrade("");
  };

  // 📊 9. Xếp loại
  const getRank = (grade: number) => {
    if (grade >= 8) return "Giỏi 🌟";
    if (grade >= 6.5) return "Khá 👍";
    return "Trung bình 👏";
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎓 Quản lý Học Sinh</Text>

      {/* Form nhập */}
      <TextInput
        placeholder="Tên học sinh"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <TextInput
        placeholder="Tuổi"
        value={age}
        onChangeText={setAge}
        keyboardType="numeric"
        style={styles.input}
      />
      <TextInput
        placeholder="Điểm"
        value={grade}
        onChangeText={setGrade}
        keyboardType="numeric"
        style={styles.input}
      />

      {editingId ? (
        <Button title="💾 Cập nhật học sinh" onPress={updateStudent} />
      ) : (
        <Button title="➕ Thêm học sinh" onPress={addStudent} />
      )}

      <View style={{ marginTop: 8 }}>
        <Button title="📊 Sắp xếp theo điểm (cao → thấp)" onPress={sortStudents} />
      </View>

      <View style={{ marginTop: 8 }}>
        <Button title="🧹 Xóa ô nhập" onPress={resetForm} />
      </View>

      <TextInput
        placeholder="🔍 Nhập tên để tìm kiếm..."
        value={search}
        onChangeText={setSearch}
        style={styles.input}
      />

      <FlatList
        data={filterStudents().filter((s) =>
          s.name.toLowerCase().includes(search.toLowerCase())
        )}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <Text style={styles.cardText}>
              #{index + 1}. 👩‍🎓 {item.name} | Tuổi: {item.age} | Điểm: {item.grade}
            </Text>
            <Text>🎯 Loại: {getRank(item.grade)}</Text>

            <View style={styles.btnRow}>
              <Button title="✏️ Sửa" onPress={() => startEdit(item)} />
              <Button
                title="🗑️ Xóa"
                color="red"
                onPress={() => confirmDelete(item.id)}
              />
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 10 }}>
            Không có học sinh nào
          </Text>
        }
      />

      <Text style={styles.summary}>
        📈 Số học sinh có điểm trên 8: {highScorers}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 8,
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#f1f1f1",
    padding: 10,
    borderRadius: 10,
    marginBottom: 8,
  },
  cardText: { fontWeight: "bold", fontSize: 18 },
  btnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },
  summary: { marginTop: 15, fontWeight: "bold", fontSize: 16 },
});

export default StudentManager;
