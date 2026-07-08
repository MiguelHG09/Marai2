import { registerRootComponent } from 'expo';

import App from './App';

/**
 * Punto de entrada raiz de la aplicacion que registra el componente principal App.
 * Asegura la correcta inicializacion del entorno en Expo Go y compilaciones nativas.
 */
registerRootComponent(App);
