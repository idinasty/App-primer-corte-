import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, Image } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function MisAdopciones() {
  const [misMascotas, setMisMascotas] = useState([]);

  useEffect(() => {
    cargarMisAdopciones();
  }, []);

  const cargarMisAdopciones = async () => {
    try {
      
      const loggedEmail = await AsyncStorage.getItem("loggedUser");
      if (!loggedEmail) return;

      
      const data = await AsyncStorage.getItem(`misAdopciones_${loggedEmail}`);
      if (data) {
        setMisMascotas(JSON.parse(data));
      } else {
        setMisMascotas([]); 
      }
    } catch (e) {
      console.log("Error cargando mis adopciones", e);
    }
  };

  const renderMascota = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.imagen }} style={styles.foto} />
      <View style={styles.info}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <Text style={styles.detalle}>🐾 {item.tipo}</Text>
        <Text style={styles.detalle}>📅 Edad: {item.edad}</Text>
        <Text style={styles.detalle}>⚥ Género: {item.genero}</Text>
        <Text style={styles.detalle}>🧬 Raza: {item.raza}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis Mascotas Adoptadas 🐶🐱</Text>

      <FlatList
        data={misMascotas}
        keyExtractor={(item) => item.id}
        renderItem={renderMascota}
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 30 }}
        ListEmptyComponent={
          <Text style={{ marginTop: 30, textAlign: "center", color: "#666" }}>
            Aún no has adoptado ninguna mascota 🐾
          </Text>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 12,
    color: "#ff7b54",
    textAlign: "center",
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
});
