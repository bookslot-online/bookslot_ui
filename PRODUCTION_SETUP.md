# Production Mode Setup Guide

## Як включити Production режим

### Для Next.js (Frontend)

#### Варіант 1: Через змінну середовища при білді

```bash
# Windows (PowerShell)
$env:APP_ENV="production"; npm run build
$env:APP_ENV="production"; npm run start

# Windows (CMD)
set APP_ENV=production && npm run build
set APP_ENV=production && npm run start

# Linux/Mac
APP_ENV=production npm run build
APP_ENV=production npm run start
```

#### Варіант 2: Створити .env.production файл

Створіть файл `.env.production` в корені проекту:

```env
APP_ENV=production
NEXT_PUBLIC_APP_ENV=production
NEXT_PUBLIC_API_BASE_URL=https://your-production-api-url.com
```

Потім запустіть:
```bash
npm run build
npm run start
```

#### Варіант 3: Використати готові скрипти

```bash
npm run build:prod
npm run start:prod
```

### Для Spring Boot (Backend)

#### Варіант 1: Через змінну середовища

```bash
# Windows (PowerShell)
$env:SPRING_PROFILES_ACTIVE="prod"; mvn spring-boot:run

# Windows (CMD)
set SPRING_PROFILES_ACTIVE=prod && mvn spring-boot:run

# Linux/Mac
SPRING_PROFILES_ACTIVE=prod mvn spring-boot:run
```

#### Варіант 2: При запуску JAR файлу

```bash
java -jar -Dspring.profiles.active=prod your-app.jar
```

#### Варіант 3: В application.properties

Додайте в `application.properties`:
```properties
spring.profiles.active=prod
```

### Налаштування змінних середовища для Production

#### Frontend (.env.production)
```env
APP_ENV=production
NEXT_PUBLIC_APP_ENV=production
NEXT_PUBLIC_API_BASE_URL=https://api.yourdomain.com
```

#### Backend (application-prod.yml або змінні середовища)
```yaml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
  security:
    user:
      name: ${ADMIN_USERNAME:admin}
      password: ${ADMIN_PASSWORD}
app:
  jwt:
    secret: ${JWT_SECRET}
    access-ttl-seconds: ${JWT_TTL_SECONDS:36000}
```

Встановіть змінні середовища:
- `OPENAI_API_KEY` - ваш OpenAI API ключ
- `ADMIN_USERNAME` - ім'я адміністратора (опціонально, за замовчуванням "admin")
- `ADMIN_PASSWORD` - пароль адміністратора
- `JWT_SECRET` - секретний ключ для JWT токенів
- `JWT_TTL_SECONDS` - час життя токену в секундах (опціонально, за замовчуванням 36000)

### Як перевірити, що Production режим активний

1. **Frontend**: Модальне вікно waitlist має з'являтися при натисканні на кнопки "Get Started"
2. **Backend**: Перевірте логи - має бути `The following profiles are active: prod`

### Важливо!

- У **development** режимі (localhost) waitlist модальне вікно **НЕ** показується, додаток працює нормально
- У **production** режимі (не localhost) waitlist модальне вікно **показується** при натисканні на кнопки

### Автоматичне визначення Production режиму

Якщо не встановлено `APP_ENV`, система автоматично визначає production режим:
- Якщо hostname **НЕ** містить "localhost" або "127.0.0.1" → production режим
- Якщо hostname містить "localhost" або "127.0.0.1" → development режим

