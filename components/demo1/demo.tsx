import { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TextInput,
    Button,
    Alert,
    StyleSheet,
} from "react-native";

type StudentType = {
    id: number;
    name: string;
    age: number;
    grade: number;
};

const Student = () => {
    const [students, setStudents] = useState<StudentType[]>([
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

    const addStudent = () => {
        if (!name || !age || !grade) {
            Alert.alert("Vui lòng nhập đầy đủ thông tin");
            return;
        }
        if (parseFloat(grade) < 0 || parseFloat(grade) > 10) {
            Alert.alert("Điểm phải nằm trong khoảng từ 0 đến 10");
            return;
        }
        if (parseInt(age) <= 0) {
            Alert.alert("Tuổi phải là số dương");
            return;
        }

        const newStudent: StudentType = {
            id: students.length + 1,
            name,
            age: parseInt(age),
            grade: parseFloat(grade),
        };

        setStudents([...students, newStudent]);
    };

    const startEdit = (student: StudentType) => {
        setEditingId(student.id);
        setName(student.name);
        setAge(student.age.toString());
        setGrade(student.grade.toString());
    };

    const updateStudent = () => {
        if (editingId === null) return;
        setStudents((prev) =>
            prev.map((s) =>
                s.id === editingId
                    ? { ...s, name, age: parseInt(age), grade: parseFloat(grade) }
                    : s
            )
        );
        setEditingId(null);
        Alert.alert("✅ Cập nhật thành công!");
    };

    const deleteStudent = (id: number) => {
        const deletedStudent = students.find((s) => s.id === id);
        setStudents((prev) => prev.filter((s) => s.id !== id));
        if (editingId === id) setEditingId(null);
        if (deletedStudent) {
            Alert.alert(
                "🗑️ Đã xóa",
                `Bạn đã xóa học sinh ${deletedStudent.name}, tuổi ${deletedStudent.age}, điểm ${deletedStudent.grade}`
            );
        }
    };

    const resetForm = () => {
        setName("");
        setAge("");
        setGrade("");
        setEditingId(null);
    };

    const filteredStudents = students
        .filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => b.grade - a.grade);

    const highScorers = students.filter((s) => s.grade > 8).length;
return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>🎓 Quản lý Danh Sách Học Sinh</Text>

            <TextInput
                placeholder="🔍 Tìm kiếm học sinh"
                value={search}
                onChangeText={setSearch}
                style={styles.input}
            />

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

            <View style={styles.resetBtn}>
                <Button title="🧹 Xóa ô nhập" onPress={resetForm} />
            </View>

            {filteredStudents.map((s) => (
                <View key={s.id} style={styles.card}>
                    <Text>
                        👩‍🎓 {s.name} - Tuổi: {s.age} - Điểm: {s.grade}
                    </Text>
                    <View style={styles.btnRow}>
                        <Button title="✏️" onPress={() => startEdit(s)} />
                        <Button
                            title="🗑️"
                            color="#fff"
                            onPress={() => deleteStudent(s.id)}
                        />
                    </View>
                </View>
            ))}

            <Text style={styles.summary}>
                📊 Số học sinh có điểm trên 8: {highScorers}
            </Text>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { padding: 20 },
    title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        padding: 8,
        marginBottom: 10,
    },
    resetBtn: { marginVertical: 10 },
    card: {
        backgroundColor: "#f1f1f1",
        padding: 10,
        borderRadius: 10,
        marginBottom: 8,
    },
    btnRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 5,
    },
    summary: { marginTop: 15, fontWeight: "bold" },
});

export default Student;