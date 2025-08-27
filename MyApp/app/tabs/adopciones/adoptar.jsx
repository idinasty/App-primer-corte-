import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function Adoptar() {
  const [mascotas, setMascotas] = useState([]);
  const [filtro, setFiltro] = useState("todos");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    cargarMascotas();
  }, []);

  const cargarMascotas = async () => {
    try {
      const data = await AsyncStorage.getItem("mascotasDisponibles");
      if (data) {
        setMascotas(JSON.parse(data));
      }
    } catch (e) {
      Alert.alert("Error", "No se pudieron cargar las mascotas");
    }
  };

  const adoptarMascota = async (mascota) => {
    try {
      const loggedEmail = await AsyncStorage.getItem("loggedUser");
      if (!loggedEmail) {
        Alert.alert("Error", "Debes iniciar sesión para adoptar");
        return;
      }

      
      const disponibles = mascotas.filter((m) => m.id !== mascota.id);
      await AsyncStorage.setItem(
        "mascotasDisponibles",
        JSON.stringify(disponibles)
      );
      setMascotas(disponibles);

      
      const guardadas = await AsyncStorage.getItem(`misAdopciones_${loggedEmail}`);
      let misAdopciones = guardadas ? JSON.parse(guardadas) : [];
      misAdopciones.push(mascota);

      
      await AsyncStorage.setItem(
        `misAdopciones_${loggedEmail}`,
        JSON.stringify(misAdopciones)
      );

      Alert.alert("Éxito", `${mascota.nombre} ahora es parte de tu familia 🐾`);
    } catch (e) {
      Alert.alert("Error", "No se pudo completar la adopción");
    }
  };

  const mascotasFiltradas = mascotas.filter((m) => {
    const coincideBusqueda =
      m.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      m.raza.toLowerCase().includes(busqueda.toLowerCase());

    const coincideFiltro = filtro === "todos" || m.tipo === filtro;

    return coincideBusqueda && coincideFiltro;
  });

  const renderMascota = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.imagen }} style={styles.foto} />
      <View style={styles.info}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <Text style={styles.detalle}>🐾 {item.tipo}</Text>
        <Text style={styles.detalle}>📅 Edad: {item.edad}</Text>
        <Text style={styles.detalle}>🧬 Raza: {item.raza}</Text>
        <Text style={styles.detalle}>⚥ Género: {item.genero}</Text>
        <Text style={styles.dueno}>
          👤 {item.dueño.nombre} ({item.dueño.ubicacion.departamento},{" "}
          {item.dueño.ubicacion.ciudad})
        </Text>
        <TouchableOpacity
          style={styles.adoptarBtn}
          onPress={() => adoptarMascota(item)}
        >
          <Text style={styles.adoptarTxt}>Adoptar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <FlatList
      data={mascotasFiltradas}
      keyExtractor={(item) => item.id}
      renderItem={renderMascota}
      contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
      ListHeaderComponent={
        <View style={{ marginBottom: 16 }}>
          <Text style={styles.title}>Mascotas en Adopción 🐶🐱</Text>

          
          <TextInput
            placeholder="Buscar por nombre o raza..."
            style={styles.input}
            value={busqueda}
            onChangeText={setBusqueda}
          />

          
          <View style={styles.filtros}>
            <TouchableOpacity
              style={[styles.filtroBtn, filtro === "todos" && styles.filtroActivo]}
              onPress={() => setFiltro("todos")}
            >
              <MaterialCommunityIcons name="apps" size={20} color="#fff" />
              <Text style={styles.filtroTxt}>Todos</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filtroBtn, filtro === "perro" && styles.filtroActivo]}
              onPress={() => setFiltro("perro")}
            >
              <MaterialCommunityIcons name="dog" size={20} color="#fff" />
              <Text style={styles.filtroTxt}>Perros</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filtroBtn, filtro === "gato" && styles.filtroActivo]}
              onPress={() => setFiltro("gato")}
            >
              <MaterialCommunityIcons name="cat" size={20} color="#fff" />
              <Text style={styles.filtroTxt}>Gatos</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filtroBtn, filtro === "otro" && styles.filtroActivo]}
              onPress={() => setFiltro("otro")}
            >
              <MaterialCommunityIcons name="rabbit" size={20} color="#fff" />
              <Text style={styles.filtroTxt}>Otros</Text>
            </TouchableOpacity>
          </View>
        </View>
      }
      ListEmptyComponent={
        <Text style={{ marginTop: 30, textAlign: "center", color: "#666" }}>
          No hay mascotas disponibles 🐾
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 20,
    color: "#ff7b54",
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 10,
    marginBottom: 14,
    backgroundColor: "#fff",
  },
  filtros: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  filtroBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ff9c7b",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  filtroActivo: {
    backgroundColor: "#ff7b54",
  },
  filtroTxt: {
    color: "#fff",
    marginLeft: 6,
    fontWeight: "600",
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff5f2",
    borderRadius: 16,
    marginBottom: 14,
    elevation: 3,
    overflow: "hidden",
  },
  foto: {
    width: 120,
    height: 120,
  },
  info: {
    flex: 1,
    padding: 10,
    justifyContent: "center",
  },
  nombre: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  detalle: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },
  dueno: {
    marginTop: 6,
    fontSize: 12,
    color: "#444",
  },
  adoptarBtn: {
    marginTop: 10,
    backgroundColor: "#ff7b54",
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: "center",
    width: 100,
  },
  adoptarTxt: {
    color: "#fff",
    fontWeight: "bold",
  },
});
