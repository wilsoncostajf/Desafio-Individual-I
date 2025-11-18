import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
  StatusBar,
  Image, // Componente para exibir as capas dos livros
} from "react-native";

// Define a estrutura para um objeto Livro
type Livro = {
  key: string; // Chave única
  title: string; // Título do livro
  authors: string; // Nome(s) do(s) autor(es) (formatado como string)
  cover: string; // URL da capa
};

// URL base para a API da Open Library
const API_BASE = "https://openlibrary.org/search.json";
// Termo de pesquisa inicial para ter uma lista de livros criativa (ex: "science")
const INITIAL_QUERY = "science"; 

export default function App() {
  // Variáveis de estado para os dados da aplicação e status da UI
  const [books, setBooks] = useState<Livro[]>([]); // Lista de Livros
  const [loading, setLoading] = useState(true); // Rastreia o carregamento inicial
  const [refreshing, setRefreshing] = useState(false); // Rastreia o "puxar para atualizar"
  const [query, setQuery] = useState(""); // Armazena o texto de entrada da pesquisa

  /**
   * Busca livros na Open Library API.
   * A pesquisa é baseada no termo 'INITIAL_QUERY' no carregamento inicial, ou em 'query' se não estiver vazio.
   */
  async function load() {
    setRefreshing(true);

    // O termo de pesquisa da API será o que o utilizador digitou, ou o termo inicial
    const searchTerm = query || INITIAL_QUERY; 
    
    try {
      // Endpoint para listar livros com base no termo de pesquisa
      const res = await fetch(`${API_BASE}?q=${searchTerm}&limit=30`);
      const json = await res.json();
      
      const rawList = json.docs;
      
      // Mapeia a lista para extrair o título, autor e ID da capa
      const data: Livro[] = rawList
        .filter((doc: any) => doc.cover_i) // Filtra apenas livros que têm capa
        .map((doc: any) => {
          // Formata os autores: junta o array de nomes em uma única string
          const authors = doc.author_name ? doc.author_name.join(', ') : 'Autor Desconhecido';
          
          return {
            key: doc.key,
            title: doc.title, 
            authors: authors,
            // URL para a capa do livro (tamanho M - Médio)
            cover: `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
          };
        });
      
      setBooks(data);
    } catch (error) {
      console.error("Erro ao carregar os livros:", error);
    } finally {
      // Para o indicador de carregamento inicial e o indicador de atualização
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Efeito para carregar dados quando o componente é montado
  useEffect(() => {
    load();
  }, []);

  // Nota: A filtragem é feita diretamente pela API na função 'load' para ser eficiente,
  // mas vamos mantê-la local para responder à pesquisa em tempo real sem um novo fetch a cada tecla.
  const filtered = query
    ? books.filter((b) => b.title.toLowerCase().includes(query.toLowerCase()))
    : books;

  // --- Renderização da UI ---

  // Mostra um indicador de carregamento enquanto a busca inicial de dados está em andamento
  if (loading) {
    return (
      <View style={styles.center}>
        {/* Configuração da barra de status para a tela de carregamento */}
        <StatusBar barStyle="dark-content" backgroundColor="#F6F7F9" />
        <ActivityIndicator size="large" color="#1E90FF" />
        <Text style={styles.muted}>A carregar Livros...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Configuração da barra de status para o conteúdo principal */}
      <StatusBar barStyle="dark-content" backgroundColor="#F6F7F9" />
      
      {/* Campo de Entrada de Pesquisa. Note: A pesquisa em tempo real filtra os resultados ATUAIS.
          Para pesquisar na API com cada tecla, a função 'load' teria de ser chamada com um debounce.
          Por simplicidade, mantemos a filtragem local dos dados já carregados. */}
      <TextInput
        placeholder="Pesquisar por título (Filtro Local)..." 
        value={query}
        onChangeText={setQuery}
        style={styles.input}
      />
      <Text style={styles.searchTip}>Puxe para atualizar e pesquisar novos termos na API (Ex: 'fiction').</Text>

      {/* Lista de Livros */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.key}
        onRefresh={load} // Puxar para atualizar agora dispara uma nova busca na API com o termo atual (ou inicial)
        refreshing={refreshing} // Controla a visibilidade do indicador de atualização
        ListEmptyComponent={<Text style={styles.mutedCentered}>Nenhum livro encontrado.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Capa do Livro */}
            <Image 
              source={{ uri: item.cover }} 
              style={styles.cardImage} 
            />
            {/* Conteúdo de Texto */}
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardAuthor}>Por: {item.authors}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

// --- Estilos ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F6F7F9" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  muted: { color: "#666" },
  mutedCentered: { color: "#666", textAlign: 'center', marginTop: 20 },

  searchTip: {
    textAlign: 'center',
    color: '#888',
    marginBottom: 8,
    fontSize: 12,
  },

  input: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 10,
    borderColor: "#DDD",
    borderWidth: StyleSheet.hairlineWidth,
    fontSize: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },

  card: {
    // Estilo do card para layout em linha (row)
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 10, 
    borderRadius: 12,
    borderColor: "#E0E0E0",
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    minHeight: 120, // Garante altura mínima
  },
  
  cardImage: {
    // Dimensões típicas de uma capa de livro em miniatura
    width: 70, 
    height: 100, 
    resizeMode: 'contain',
    marginRight: 15,
  },
  
  cardContent: {
    flex: 1,
    justifyContent: 'center',
  },
  
  cardTitle: { fontWeight: "700", fontSize: 16, color: "#333" },
  cardAuthor: { color: "#555", fontSize: 14, marginTop: 4, fontStyle: 'italic' },
});
