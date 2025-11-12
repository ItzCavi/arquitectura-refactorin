# Guía para Subir el Proyecto a GitHub

Esta guía te ayudará a subir el proyecto TripBalance con los patrones de diseño implementados a GitHub.

## 📋 Prerrequisitos

1. Tener Git instalado en tu sistema
2. Tener una cuenta de GitHub
3. Tener configurado Git con tu nombre y email:
```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu@email.com"
```

## 🚀 Pasos para Subir a GitHub

### 1. Inicializar el Repositorio Git

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
# Inicializar repositorio Git
git init

# Verificar que se creó correctamente
git status
```

### 2. Crear/Verificar .gitignore

El proyecto ya tiene un `.gitignore`. Verifica que incluya:

```
# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# local env files
.env*.local
.env

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
```

### 3. Agregar Archivos al Staging

```bash
# Agregar todos los archivos
git add .

# Verificar qué archivos se agregaron
git status
```

### 4. Crear el Primer Commit

```bash
git commit -m "feat: Implementación de patrones de diseño (Builder, Adapter, Observer, Strategy)

- Builder Pattern: TripBuilder y UserBuilder para construcción segura de objetos
- Adapter Pattern: Abstracción de localStorage y MongoDB
- Observer Pattern: Sistema de notificaciones para cambios en viajes
- Strategy Pattern: Diferentes estrategias de cálculo de gastos
- Documentación completa en DESIGN_PATTERNS.md
- Arquitectura Hexagonal mantenida"
```

### 5. Crear Repositorio en GitHub

1. Ve a [GitHub](https://github.com)
2. Haz clic en el botón **"New"** o **"+"** → **"New repository"**
3. Configura el repositorio:
   - **Repository name**: `tripbalance-design-patterns` (o el nombre que prefieras)
   - **Description**: "Aplicación de gestión de gastos de viajes con patrones de diseño y arquitectura hexagonal"
   - **Visibility**: Public o Private (según tu preferencia)
   - **NO** marques "Initialize this repository with a README" (ya tenemos uno)
4. Haz clic en **"Create repository"**

### 6. Conectar Repositorio Local con GitHub

GitHub te mostrará comandos. Usa estos (reemplaza con tu URL):

```bash
# Agregar el repositorio remoto
git remote add origin https://github.com/TU_USUARIO/tripbalance-design-patterns.git

# Verificar que se agregó correctamente
git remote -v

# Cambiar a la rama main (si estás en master)
git branch -M main

# Subir el código
git push -u origin main
```

### 7. Verificar en GitHub

1. Refresca la página de tu repositorio en GitHub
2. Deberías ver todos los archivos subidos
3. Verifica que se vean correctamente:
   - README.md
   - DESIGN_PATTERNS.md
   - Estructura de carpetas

## 📝 Commits Adicionales Recomendados

Si quieres organizar mejor el historial, puedes hacer commits separados:

```bash
# Commit 1: Modelos y Builders
git add src/domain/
git commit -m "feat(domain): Implementar Builder Pattern para Trip y User"

# Commit 2: Adapters
git add src/infrastructure/adapters/
git add src/application/services/storageService.js
git commit -m "feat(infrastructure): Implementar Adapter Pattern para abstracción de datos"

# Commit 3: Observers
git add src/application/observers/
git add src/application/services/tripNotificationService.js
git commit -m "feat(application): Implementar Observer Pattern para notificaciones"

# Commit 4: Strategies
git add src/application/strategies/
git add src/application/services/expenseCalculationService.js
git commit -m "feat(application): Implementar Strategy Pattern para cálculo de gastos"

# Commit 5: Documentación
git add DESIGN_PATTERNS.md README.md IMPLEMENTATION_TODO.md
git commit -m "docs: Agregar documentación completa de patrones de diseño"

# Subir todos los commits
git push origin main
```

## 🌿 Crear Rama de Desarrollo (Opcional)

```bash
# Crear rama de desarrollo
git checkout -b develop

# Subir rama a GitHub
git push -u origin develop

# Volver a main
git checkout main
```

## 📊 Estructura Final en GitHub

Tu repositorio debería verse así:

```
tripbalance-design-patterns/
├── 📄 README.md (con info de patrones)
├── 📄 DESIGN_PATTERNS.md (documentación completa)
├── 📄 ARQUITECTURA_HEXAGONAL.md
├── 📄 IMPLEMENTATION_TODO.md
├── 📄 package.json
├── 📁 src/
│   ├── 📁 domain/
│   │   ├── 📁 builders/ (Builder Pattern)
│   │   └── 📁 models/
│   ├── 📁 application/
│   │   ├── 📁 observers/ (Observer Pattern)
│   │   ├── 📁 strategies/ (Strategy Pattern)
│   │   └── 📁 services/
│   ├── 📁 infrastructure/
│   │   ├── 📁 adapters/ (Adapter Pattern)
│   │   ├── 📁 database/
│   │   └── 📁 web/
│   └── 📁 presentation/
└── ...
```

## 🎯 Descripción Sugerida para GitHub

Copia esto en la descripción de tu repositorio:

```
🚀 TripBalance - Gestión de Gastos de Viajes

Aplicación web para gestionar gastos compartidos en viajes, implementando:
✅ Arquitectura Hexagonal
✅ 4 Patrones de Diseño (Builder, Adapter, Observer, Strategy)
✅ Next.js + React + MongoDB

📖 Ver DESIGN_PATTERNS.md para documentación completa
```

## 🏷️ Topics Sugeridos para GitHub

Agrega estos topics a tu repositorio:

- `nextjs`
- `react`
- `mongodb`
- `design-patterns`
- `hexagonal-architecture`
- `builder-pattern`
- `adapter-pattern`
- `observer-pattern`
- `strategy-pattern`
- `clean-architecture`
- `typescript`
- `expense-tracker`

## 🔒 Configuración de Seguridad

**IMPORTANTE**: Asegúrate de que `.env.local` esté en `.gitignore` y NUNCA subas:
- Credenciales de MongoDB
- API Keys
- Tokens de acceso
- Contraseñas

## 📱 Compartir el Proyecto

Una vez subido, puedes compartir:

```
🔗 URL del repositorio:
https://github.com/TU_USUARIO/tripbalance-design-patterns

📖 Documentación de patrones:
https://github.com/TU_USUARIO/tripbalance-design-patterns/blob/main/DESIGN_PATTERNS.md
```

## 🎓 Comandos Git Útiles

```bash
# Ver estado del repositorio
git status

# Ver historial de commits
git log --oneline

# Ver diferencias
git diff

# Deshacer cambios no commiteados
git checkout -- archivo.js

# Ver ramas
git branch -a

# Actualizar desde GitHub
git pull origin main

# Ver remotes configurados
git remote -v
```

## ✅ Checklist Final

Antes de compartir tu repositorio, verifica:

- [ ] README.md actualizado con información de patrones
- [ ] DESIGN_PATTERNS.md completo y legible
- [ ] .gitignore configurado correctamente
- [ ] No hay archivos sensibles (.env, credenciales)
- [ ] Código comentado y documentado
- [ ] package.json con dependencias correctas
- [ ] Commits con mensajes descriptivos
- [ ] Repositorio público o privado según preferencia

## 🎉 ¡Listo!

Tu proyecto ahora está en GitHub con todos los patrones de diseño implementados y documentados.

---

**Nota**: Si necesitas ayuda con Git o GitHub, consulta:
- [Git Documentation](https://git-scm.com/doc)
- [GitHub Guides](https://guides.github.com/)
