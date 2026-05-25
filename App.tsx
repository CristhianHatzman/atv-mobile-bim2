import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type DddResponse = {
  state: string;
  cities: string[];
};

const DDD_API_BASE = 'https://brasilapi.com.br/api/ddd/v1';

export default function App() {
  const [dddInput, setDddInput] = useState('');
  const [requestedDdd, setRequestedDdd] = useState<string | null>(null);
  const [data, setData] = useState<DddResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!requestedDdd) {
      return;
    }

    let isActive = true;

    const fetchDdd = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${DDD_API_BASE}/${requestedDdd}`);

        if (!response.ok) {
          throw new Error('DDD nao encontrado.');
        }

        const payload: DddResponse = await response.json();

        if (isActive) {
          setData(payload);
        }
      } catch (err) {
        if (isActive) {
          setData(null);
          setError(err instanceof Error ? err.message : 'Erro na consulta.');
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchDdd();

    return () => {
      isActive = false;
    };
  }, [requestedDdd]);

  const handleSearch = () => {
    const normalized = dddInput.trim();

    if (!/^[0-9]{2}$/.test(normalized)) {
      setError('Informe um DDD com 2 digitos numericos.');
      setData(null);
      setRequestedDdd(null);
      return;
    }

    setError(null);
    setRequestedDdd(normalized);
    Keyboard.dismiss();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Consulta de DDD</Text>

      <Text style={styles.label}>Codigo DDD</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        placeholder="Ex: 11"
        maxLength={2}
        value={dddInput}
        onChangeText={setDddInput}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSearch}
        disabled={loading}
      >
        <Text style={styles.buttonText}>Buscar</Text>
      </TouchableOpacity>

      {loading && (
        <View style={styles.loadingArea}>
          <ActivityIndicator size="small" />
          <Text style={styles.loadingText}>Consultando...</Text>
        </View>
      )}

      {error && <Text style={styles.errorText}>{error}</Text>}

      {data && !loading && (
        <View style={styles.resultArea}>
          <Text style={styles.resultTitle}>UF: {data.state}</Text>
          <Text style={styles.resultSubtitle}>Cidades</Text>
          <FlatList
            data={data.cities}
            keyExtractor={(item, index) => `${item}-${index}`}
            renderItem={({ item }) => (
              <Text style={styles.cityItem}>• {item}</Text>
            )}
          />
        </View>
      )}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f8',
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 24,
    color: '#1b1f24',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#3a3f45',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#d0d7de',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#fff',
    marginBottom: 12,
  },
  button: {
    width: '100%',
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: '#93c5fd',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  loadingArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#3a3f45',
  },
  errorText: {
    color: '#b42318',
    fontSize: 14,
    marginBottom: 12,
  },
  resultArea: {
    flex: 1,
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1b1f24',
    marginBottom: 8,
  },
  resultSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3a3f45',
    marginBottom: 8,
  },
  cityItem: {
    fontSize: 14,
    color: '#1b1f24',
    marginBottom: 6,
  },
});
