// SKILL: frontend-design
// Rediseñar esta pantalla siguiendo el estilo institucional de EPN en línea
// 
// AESTHETIC DIRECTION: Institucional refinado - limpio, profesional, confiable
//
// HEADER:
// - Fondo azul oscuro (#1a2744)
// - Logo EPN a la izquierda
// - Logo EPN en esta ruta: /Users/dam/cv-creator-app/assets/images/epn.png
// - Nombre de usuario a la derecha
// - Texto blanco
//
// BODY:
// - Fondo gris muy claro (#f8f8f8)
// - Grid de 2 columnas de tarjetas cuadradas
// - Tarjetas blancas con borde redondeado y sombra suave
// - Icono azul oscuro centrado arriba (usar MaterialIcons)
// - Texto en mayúsculas centrado abajo
//
// FOOTER:
// - Fondo azul oscuro (#1a2744)
// - Texto blanco centrado "Escuela Politécnica Nacional"
//
// COLORES:
// - Primary: #1a2744
// - Background: #f8f8f8
// - Card: #FFFFFF
// - Text: #FFFFFF (sobre fondo oscuro)
// - Icon: #1a2744

Usando el estilo existente de la app, crear una nueva 
pantalla llamada Habilities.tsx con lo siguiente:

1. Lista de habilidades técnicas mostrando:
   - Nombre de la habilidad
   - Categoría 
   - Nivel (Básico, Intermedio, Avanzado, Experto)

2. Botón flotante (+) que abra un modal para agregar habilidad con:
   - Campo de texto para el nombre
   - Selector de categoría
   - Selector de nivel con 4 opciones en grid de 2x2:
     Básico, Intermedio, Avanzado, Experto
   - Botón "Guardar" 

3. Usar el mismo patrón de Header y Footer de las otras pantallas.
   Reutilizar componentes existentes del proyecto.

Parte 2
Usando expo-print y expo-sharing, crear una función 
exportToPDF que:

1. Genere un PDF con la lista de habilidades formateada profesionalmente.
2. Permita al usuario compartir el PDF usando las opciones nativas del dispositivo.
3. Asegúrate de que el PDF tenga un diseño limpio y profesional, siguiendo el estilo institucional de EPN en línea.
4. Incluir el logo de EPN en el PDF y un encabezado con el nombre del usuario.
5. En la vista previa elimina la categoria de la habilidad puesta

Parte 3
Migrar todos los formularios del proyecto de React Hook Form 
a TanStack Form (@tanstack/react-form).

1. Desinstalar react-hook-form:
   npm uninstall react-hook-form

2. Instalar TanStack Form:
   npm install @tanstack/react-form

3. En cada formulario del proyecto reemplazar:
   - useForm de react-hook-form → useForm de @tanstack/react-form
   - register → form.Field
   - handleSubmit → form.handleSubmit
   - formState.errors → field.state.meta.errors

4. Agregar validaciones en cada campo:
   - Nombre: requerido, mínimo 2 caracteres
   - Email: requerido, formato válido
   - Teléfono: solo números, mínimo 7 dígitos
   - Campos de texto: requerido, no vacío
   - Mostrar mensaje de error debajo de cada campo 
     en color rojo

5. Mantener el mismo estilo visual de la app pero con la nueva lógica de formularios.

Parte 4
Agregar tests unitarios usando Jest y React Testing Library para validar la funcionalidad de exportación a PDF.
1.Escribir al menos un test unitario para validar que el PDF generado contiene las secciones esperadas.