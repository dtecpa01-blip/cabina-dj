# Cabina DJ

Tu DJ personal en el celular: una voz en español que presenta cada canción, conversa entre temas y cambia de estilo cuando se lo pides (con botones, escribiendo o hablando). Mezcla música de **Spotify** y **YouTube / YouTube Music**.

## Cómo funciona

- **Spotify:** la Cabina controla la app de Spotify de tu celular (Spotify Connect). Necesitas Premium y tener la app de Spotify abierta o activa.
- **YouTube / YouTube Music:** se reproduce dentro de la Cabina con el reproductor oficial. Pega enlaces de playlists o canciones en la configuración de cada estilo.
- **La voz:** elige entre la voz del celular (gratis, robótica), **ElevenLabs** (la más natural) o **Azure** (natural, con acentos de México, Colombia, Argentina y España). Las claves se guardan solo en tu celular. Elige personalidad (energético, relajado, divertido, elegante) y forma de hablar (neutro, México, Colombia, Argentina, España).
- **Pedidos:** «más intenso», «algo tranquilo», «pon algo de Shakira», «siguiente», «pausa», «qué suena», «habla menos», «habla más», «solo música».

## Publicarla (GitHub Pages)

1. En el repositorio: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`. Guarda.
2. En un par de minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.
3. Ábrela en el celular con Chrome y elige **Menú → Agregar a la pantalla principal**.

## Conectar Spotify (una sola vez)

1. Entra a https://developer.spotify.com/dashboard → **Create app**.
2. En **Redirect URIs** pega la dirección exacta de tu Cabina (la ves en la configuración de la app, con botón Copiar).
3. Marca **Web API** y guarda. Copia el **Client ID**.
4. En la Cabina: **Configuración → Spotify →** pega el Client ID → **Conectar Spotify**.

## Límites conocidos

- La pantalla debe quedarse encendida con la Cabina abierta (la app pide que no se apague). Si cambias de app, YouTube se pausa y el DJ deja de hablar.
- Tu lista «Me gusta» de YouTube Music es privada y no se puede reproducir aquí; las playlists normales, sí.
- Amazon Music no permite que otras apps reproduzcan su música.
