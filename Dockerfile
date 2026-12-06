# Marco Tulio — sitio estático (HTML/CSS/JS puro, sin build step)
FROM nginx:alpine

# Config custom de nginx (gzip, cache headers, fallback a index.html)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Contenido estático del sitio
COPY index.html /usr/share/nginx/html/index.html
COPY site.webmanifest /usr/share/nginx/html/site.webmanifest
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/
COPY assets/img/gallery/ /usr/share/nginx/html/assets/img/gallery/
COPY assets/img/icons/ /usr/share/nginx/html/assets/img/icons/

# Asegura permisos de lectura (el filesystem de origen puede copiar modos restrictivos)
RUN chmod -R a+rX /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
