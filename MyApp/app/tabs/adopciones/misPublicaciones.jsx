import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, FlatList, Image, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";

export default function MisPublicaciones() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    cargarPublicaciones();
  }, []);

  
  useFocusEffect(
    useCallback(() => {
      cargarPublicaciones();
    }, [])
  );

  const cargarPublicaciones = async () => {
    try {
      const loggedEmail = await AsyncStorage.getItem("loggedUser");
      if (!loggedEmail) return;

      setUserEmail(loggedEmail);

      
      const profileStr = await AsyncStorage.getItem(loggedEmail);
      const profile = profileStr ? JSON.parse(profileStr) : null;
      if (profile?.name) setUserName(profile.name);

      const data = await AsyncStorage.getItem("mascotasDisponibles");
      const adoptadas = await AsyncStorage.getItem("misAdopciones");

      let disponibles = data ? JSON.parse(data) : [];
      let yaAdoptadas = adoptadas ? JSON.parse(adoptadas) : [];

      
      const mias = [...disponibles, ...yaAdoptadas].filter((m) => {
        if (!m?.dueño) return false;
        if (m.dueño.email) return m.dueño.email === loggedEmail;
        
        if (userName) return m.dueño.nombre === userName;
        return false;
      });

      setPublicaciones(mias);
    } catch (e) {
      console.log("Error cargando publicaciones", e);
    }
  };

  const renderMascota = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.imagen }} style={styles.foto} />
      <View style={styles.info}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <Text style={styles.detalle}>🐾 {item.tipo}</Text>
        <Text style={styles.detalle}>📅 Edad: {item.edad}</Text>
        <Text style={styles.detalle}>🧬 Raza: {item.raza}</Text>
        <Text style={styles.detalle}>⚧ Género: {item.genero}</Text>
        <Text
          style={[
            styles.estado,
            { color: item.adoptado ? "green" : "orange" },
          ]}
        >
          {item.adoptado ? "✅ Adoptado" : "⌛ En adopción"}
        </Text>
      </View>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mis Publicaciones 🐾</Text>

      <FlatList
        data={publicaciones}
        keyExtractor={(item) => item.id}
        renderItem={renderMascota}
        scrollEnabled={false} 
        contentContainerStyle={{ paddingBottom: 30 }}
        ListEmptyComponent={
          <Text style={{ marginTop: 30, textAlign: "center", color: "#666" }}>
            No has publicado mascotas aún 🐶🐱
          </Text>
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#ff7b54",
    textAlign: "center",
    marginTop: 30, 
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
  estado: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: "bold",
  },
});
