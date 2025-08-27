
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Switch,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Modal from "react-native-modal";
import * as ImagePicker from "expo-image-picker";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Avatar, SegmentedButtons } from "react-native-paper";

export default function Perfil() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  
  const [isCorreoModal, setIsCorreoModal] = useState(false);
  const [isUbicacionModal, setIsUbicacionModal] = useState(false);
  const [isPasswordModal, setIsPasswordModal] = useState(false);

  
  const [alert, setAlert] = useState({ visible: false, type: "", message: "" });

  
  const [currentPass, setCurrentPass] = useState("");
  const [newEmail, setNewEmail] = useState("");

  
  const [departamento, setDepartamento] = useState("");
  const [ciudad, setCiudad] = useState("");

  
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  
  const [avatar, setAvatar] = useState(null);

  
  const [notificaciones, setNotificaciones] = useState(false);

  
  const [selected, setSelected] = useState("");

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    if (selected === "publicaciones") {
      router.push("./adopciones/misPublicaciones");
    } else if (selected === "adopciones") {
      router.push("./adopciones/misAdopciones");
    }
  }, [selected]);

  const loadUser = async () => {
    try {
      const loggedEmail = await AsyncStorage.getItem("loggedUser");
      if (loggedEmail) {
        const userData = await AsyncStorage.getItem(loggedEmail);
        if (userData) {
          const parsed = JSON.parse(userData);
          setUser({ email: loggedEmail, ...parsed });

          if (parsed.ubicacion) {
            setDepartamento(parsed.ubicacion.departamento);
            setCiudad(parsed.ubicacion.ciudad);
          }
          if (parsed.avatar) setAvatar(parsed.avatar);
          if (parsed.notificaciones !== undefined)
            setNotificaciones(parsed.notificaciones);
        }
      }
    } catch (e) {
      showAlert("error", "No se pudieron cargar los datos");
    }
  };

  const showAlert = (type, message) => {
    setAlert({ visible: true, type, message });
    setTimeout(() => setAlert({ ...alert, visible: false }), 2000);
  };

  
  const handlePickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      const newAvatar = result.assets[0].uri;
      setAvatar(newAvatar);
      const updatedUser = { ...user, avatar: newAvatar };
      await AsyncStorage.setItem(user.email, JSON.stringify(updatedUser));
      setUser(updatedUser);
      showAlert("success", "Avatar actualizado 🖼️");
    }
  };

  
  const toggleNotificaciones = async () => {
    const newState = !notificaciones;
    setNotificaciones(newState);
    const updatedUser = { ...user, notificaciones: newState };
    await AsyncStorage.setItem(user.email, JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  
  const handleChangeCorreo = async () => {
    if (!currentPass || !newEmail)
      return showAlert("error", "Complete todos los campos");
    if (currentPass !== user.password)
      return showAlert("error", "Contraseña incorrecta");

    try {
      const newUserData = { ...user, email: newEmail };
      await AsyncStorage.setItem(newEmail, JSON.stringify(newUserData));
      await AsyncStorage.removeItem(user.email);
      await AsyncStorage.setItem("loggedUser", newEmail);
      setUser(newUserData);
      setNewEmail("");
      setCurrentPass("");
      setIsCorreoModal(false);
      showAlert("success", "Correo actualizado correctamente ✅");
    } catch (e) {
      showAlert("error", "No se pudo cambiar el correo");
    }
  };

  
  const handleChangeUbicacion = async () => {
    if (!departamento || !ciudad)
      return showAlert("error", "Ingrese departamento y ciudad");

    try {
      const updatedUser = { ...user, ubicacion: { departamento, ciudad } };
      await AsyncStorage.setItem(user.email, JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsUbicacionModal(false);
      showAlert("success", "Ubicación actualizada 📍");
    } catch (e) {
      showAlert("error", "No se pudo guardar la ubicación");
    }
  };

  
  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword)
      return showAlert("error", "Complete todos los campos");
    if (oldPassword !== user.password)
      return showAlert("error", "La contraseña actual es incorrecta");
    if (newPassword !== confirmPassword)
      return showAlert("error", "Las contraseñas no coinciden");

    try {
      const updatedUser = { ...user, password: newPassword };
      await AsyncStorage.setItem(user.email, JSON.stringify(updatedUser));
      setUser(updatedUser);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsPasswordModal(false);
      showAlert("success", "Contraseña actualizada 🔒");
    } catch (e) {
      showAlert("error", "No se pudo actualizar la contraseña");
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      <View style={styles.card}>
        <TouchableOpacity onPress={handlePickAvatar}>
          {avatar ? (
            <Avatar.Image size={90} source={{ uri: avatar }} />
          ) : (
            <Avatar.Icon size={90} icon="account" />
          )}
        </TouchableOpacity>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        {user.ubicacion ? (
          <Text style={styles.ubicacion}>
            📍 {user.ubicacion.departamento}, {user.ubicacion.ciudad}
          </Text>
        ) : (
          <Text style={styles.ubicacion}>📍 Sin ubicación</Text>
        )}
      </View>

      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Opciones</Text>
        <SegmentedButtons
          value={selected}
          onValueChange={setSelected}
          buttons={[
            { value: "publicaciones", label: "Mis Publicaciones" },
            { value: "adopciones", label: "Mis Adopciones" },
          ]}
        />
      </View>

      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Configuración</Text>

        <TouchableOpacity style={styles.option} onPress={() => setIsCorreoModal(true)}>
          <MaterialCommunityIcons name="email-edit" size={24} color="#555" />
          <Text style={styles.optionText}>Cambiar correo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option} onPress={() => setIsUbicacionModal(true)}>
          <MaterialCommunityIcons name="map-marker" size={24} color="#555" />
          <Text style={styles.optionText}>Agregar / Cambiar ubicación</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option} onPress={() => setIsPasswordModal(true)}>
          <MaterialCommunityIcons name="lock-reset" size={24} color="#555" />
          <Text style={styles.optionText}>Actualizar contraseña</Text>
        </TouchableOpacity>

        
        <View style={[styles.option, { justifyContent: "space-between" }]}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <MaterialCommunityIcons name="bell" size={24} color="#555" />
            <Text style={styles.optionText}>Notificaciones</Text>
          </View>
          <Switch value={notificaciones} onValueChange={toggleNotificaciones} />
        </View>
      </View>

      
      <Modal
        isVisible={alert.visible}
        backdropOpacity={0.3}
        animationIn="zoomIn"
        animationOut="zoomOut"
        onBackdropPress={() => setAlert({ ...alert, visible: false })}
      >
        <View
          style={[
            styles.alertBox,
            alert.type === "success" ? styles.successBox : styles.errorBox,
          ]}
        >
          <MaterialCommunityIcons
            name={alert.type === "success" ? "check-circle" : "alert-circle"}
            size={40}
            color="#fff"
          />
          <Text style={styles.alertMsg}>{alert.message}</Text>
        </View>
      </Modal>
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fefefe",
    alignItems: "center",
    padding: 20,
  },
  loading: {
    fontSize: 16,
    color: "#666",
    marginTop: 50,
  },
  card: {
    width: "95%",
    alignItems: "center",
    backgroundColor: "#fff5f2",
    borderRadius: 20,
    padding: 20,
    marginVertical: 20,
    elevation: 4,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 10,
    color: "#333",
  },
  email: {
    fontSize: 16,
    color: "#555",
    marginTop: 4,
  },
  ubicacion: {
    fontSize: 14,
    marginTop: 8,
    color: "#444",
  },
  section: {
    width: "95%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#ff7b54",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  optionText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 12,
  },
  alertBox: {
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
  },
  successBox: {
    backgroundColor: "#ff7b54",
  },
  errorBox: {
    backgroundColor: "#e53935",
  },
  alertMsg: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 10,
    textAlign: "center",
  },
});
