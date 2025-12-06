import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView
} from "react-native";

// Định nghĩa kiểu dữ liệu để CartScreen sử dụng
export type DeliveryInfo = {
  name: string;
  phone: string;
  address: string;
};

type Props = {
  visible: boolean;
  initialInfo?: DeliveryInfo;
  onCancel: () => void;
  onSubmit: (info: DeliveryInfo) => void;
};

const AddressModal = ({
  visible,
  initialInfo = { name: "", phone: "", address: "" },
  onCancel,
  onSubmit,
}: Props) => {
  const [name, setName] = useState(initialInfo.name);
  const [phone, setPhone] = useState(initialInfo.phone);
  const [address, setAddress] = useState(initialInfo.address);
  
  const [errors, setErrors] = useState({ name: "", phone: "", address: "" });

  const phoneRef = useRef<TextInput>(null);
  const addressRef = useRef<TextInput>(null);

  useEffect(() => {
    if (visible) {
      setName(initialInfo.name || "");
      setPhone(initialInfo.phone || "");
      setAddress(initialInfo.address || "");
      setErrors({ name: "", phone: "", address: "" });
    }
  }, [visible, initialInfo]);

  const validate = () => {
    let isValid = true;
    let newErrors = { name: "", phone: "", address: "" };

    // 1. Kiểm tra Tên
    if (!name.trim()) {
      newErrors.name = "Vui lòng nhập tên người nhận";
      isValid = false;
    }

    const phoneRegex = /^[0-9]{9,11}$/;
    if (!phone.trim()) {
      newErrors.phone = "Vui lòng nhập số điện thoại";
      isValid = false;
    } else if (!phoneRegex.test(phone)) {
      newErrors.phone = "SĐT không hợp lệ (chỉ nhập số)";
      isValid = false;
    }

    if (!address.trim()) {
      newErrors.address = "Vui lòng nhập địa chỉ nhận hàng";
      isValid = false;
    } else if (address.trim().length < 5) {
      newErrors.address = "Địa chỉ quá ngắn, vui lòng ghi rõ hơn";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSubmit({ name, phone, address });
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.backdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardView}
          >
            <View style={styles.modalContainer}>
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                
                <View style={styles.header}>
                  <Text style={styles.icon}>📦</Text>
                  <Text style={styles.title}>Thông tin giao hàng</Text>
                  <Text style={styles.subtitle}>Shipper sẽ liên lạc qua số này</Text>
                </View>

                {/* --- INPUT TÊN --- */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Tên người nhận (*)</Text>
                  <TextInput
                    style={[styles.input, errors.name ? styles.inputError : null]}
                    placeholder="Ví dụ: Nguyễn Văn A"
                    value={name}
                    onChangeText={setName}
                    returnKeyType="next"
                    onSubmitEditing={() => phoneRef.current?.focus()}
                  />
                  {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
                </View>

                {/* --- INPUT SĐT --- */}
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Số điện thoại (*)</Text>
                  <TextInput
                    ref={phoneRef}
                    style={[styles.input, errors.phone ? styles.inputError : null]}
                    placeholder="Ví dụ: 0912345678"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                    returnKeyType="next"
                    onSubmitEditing={() => addressRef.current?.focus()}
                  />
                  {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Địa chỉ nhận hàng (*)</Text>
                  <TextInput
                    ref={addressRef}
                    style={[styles.input, styles.textArea, errors.address ? styles.inputError : null]}
                    placeholder="Số nhà, Tên đường, Phường/Xã..."
                    multiline
                    numberOfLines={3}
                    value={address}
                    onChangeText={setAddress}
                  />
                  {errors.address ? <Text style={styles.errorText}>{errors.address}</Text> : null}
                </View>

                <View style={styles.row}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
                    <Text style={styles.cancelText}>Hủy</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
                    <Text style={styles.submitText}>Xác nhận</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  keyboardView: { width: "100%" },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    maxHeight: '90%',
    elevation: 10,
  },
  header: { alignItems: "center", marginBottom: 20 },
  icon: { fontSize: 36, marginBottom: 5 },
  title: { fontSize: 18, fontWeight: "bold", color: "#333" },
  subtitle: { fontSize: 13, color: "#666" },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 6, color: "#444" },
  input: {
    backgroundColor: "#F5F7FB",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    color: "#333",
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  inputError: { borderColor: "#FF6B6B", backgroundColor: "#FFF0F0" },
  errorText: { color: "#FF6B6B", fontSize: 12, marginTop: 4, marginLeft: 4 },
  row: { flexDirection: "row", gap: 12, marginTop: 10 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, backgroundColor: "#EFF2F5", alignItems: "center" },
  cancelText: { color: "#555", fontWeight: "600" },
  submitBtn: { flex: 2, paddingVertical: 14, borderRadius: 10, backgroundColor: "#FF6B6B", alignItems: "center" },
  submitText: { color: "#fff", fontWeight: "bold" },
});

export default AddressModal;




