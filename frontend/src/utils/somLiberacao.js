import { Audio } from 'expo-av'; // Caso use Expo / React Native
// Ou no navegador / Web:
import liberacaoSom from '../assets/Test Sound Effect.mp3';

export async function tocarSomLiberacao() {
  try {
    const audio = new Audio(liberacaoSom);
    await audio.play();
  } catch (err) {
    console.warn('Não foi possível reproduzir o som de liberação:', err);
  }
}
