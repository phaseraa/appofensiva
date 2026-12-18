import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

interface Props {
  children: React.ReactNode;
}

interface State {
  error: Error | null;
}

export class RootErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[RootErrorBoundary]', error, info.componentStack);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <View style={styles.container}>
        <Text style={styles.emoji}>🐱</Text>
        <Text style={styles.title}>Algo deu errado</Text>
        <Text style={styles.message}>{error.message || String(error)}</Text>
        <ScrollView style={styles.stackBox}>
          <Text style={styles.stack}>{error.stack ?? 'Sem stack disponível.'}</Text>
        </ScrollView>
        <Text onPress={this.reset} style={styles.retry}>
          TENTAR NOVAMENTE
        </Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 24,
    paddingTop: 64,
  },
  emoji: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 8,
  },
  title: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 22,
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: '#B91C1C',
    marginBottom: 12,
  },
  stackBox: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  stack: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    lineHeight: 16,
    color: '#374151',
  },
  retry: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 16,
    color: '#FF9600',
    textAlign: 'center',
    padding: 16,
  },
});
