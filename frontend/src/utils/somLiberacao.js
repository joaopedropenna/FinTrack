import { Audio } from 'expo-av';

const somAsset = require('../assets/liberacao.mp3');

export async function tocarSomLiberacao() {
  try {
    const { sound } = await Audio.Sound.createAsync(somAsset);
    await sound.playAsync();
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.didJustFinish) {
        sound.unloadAsync();
      }
    });
  } catch (err) {
    console.warn('Não foi possível reproduzir o som de liberação:', err);
  }
}
