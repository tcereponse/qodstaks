import * as SecureStore from 'expo-secure-store';

export async function saveToken(token: string) {
  await SecureStore.setItemAsync('jwt_token', token);
}
export async function getToken() {
  return await SecureStore.getItemAsync('jwt_token');
}
