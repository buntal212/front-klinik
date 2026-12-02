<template>
  <q-page class="login-page">
    <div class="login-shell">
      <section class="login-visual" aria-label="Interior klinik U-NIK">
        <img :src="clinicReception" class="clinic-photo" alt="Resepsionis Klinik Spesialis U-NIK" />
        <div class="visual-shade"></div>
        <div class="reception-sign" aria-label="U-NIK Klinik Spesialis">
          <img :src="unikLogo" alt="U-NIK Sistem Informasi Klinik" />
        </div>

        <div class="visual-content">
          <div class="visual-copy">
            <p class="eyebrow">Sistem Informasi Manajemen Klinik</p>
            <h1>Pelayanan kesehatan yang terkelola dengan lebih baik.</h1>
            <p class="visual-description">
              Kelola operasional klinik dalam satu sistem yang aman, praktis, dan terintegrasi.
            </p>
          </div>
        </div>
      </section>

      <section class="login-panel" aria-labelledby="login-title">
        <div class="form-wrap">
          <div class="form-brand">
            <img :src="unikLogo" alt="U-NIK Sistem Informasi Klinik" />
          </div>
          <div class="form-heading">
            <h2 id="login-title">Masuk ke akun Anda</h2>
          </div>

          <q-form ref="loginForm" class="login-form" @submit="submitLogin">
            <q-input
              v-model.trim="username"
              outlined
              label="Username"
              autocomplete="username"
              :rules="[(value) => !!value || 'Username wajib diisi']"
              hide-bottom-space
              class="form-field"
            >
              <template #prepend><q-icon name="person_outline" /></template>
            </q-input>

            <q-input
              v-model="password"
              outlined
              label="Password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              :rules="[(value) => !!value || 'Password wajib diisi']"
              hide-bottom-space
              class="form-field"
            >
              <template #prepend><q-icon name="lock_outline" /></template>
              <template #append>
                <q-btn
                  flat
                  round
                  dense
                  :icon="showPassword ? 'visibility_off' : 'visibility'"
                  :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                  @click="showPassword = !showPassword"
                />
              </template>
            </q-input>

            <div class="form-options">
              <q-checkbox v-model="rememberMe" label="Ingat saya" dense color="primary" />
              <button type="button" class="forgot-password" @click="showForgotInfo">
                Lupa password?
              </button>
            </div>

            <q-btn
              type="submit"
              label="Masuk"
              no-caps
              unelevated
              color="primary"
              class="login-button"
              :loading="isLoading"
            />
          </q-form>

          <p class="help-text">
            Butuh bantuan? <a href="mailto:support@unik.co.id">Hubungi administrator</a>
          </p>
        </div>

        <p class="copyright">© 2026 U-NIK · Developed by Udumbara Informatika</p>
      </section>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/global/auth'
import clinicReception from '@/assets/images/unik-specialist-reception-wall-sign.png'
import unikLogo from '@/assets/images/logo_unik_512px.png'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const loginForm = ref(null)
const username = ref('')
const password = ref('')
const showPassword = ref(false)
const rememberMe = ref(false)
const isLoading = ref(false)

async function submitLogin() {
  const isValid = await loginForm.value?.validate()

  if (!isValid) return

  isLoading.value = true
  try {
    const payload = await authStore.login({
      username: username.value,
      password: password.value,
    })

    $q.notify({
      message: `Login berhasil. Selamat datang, ${payload.user.name}.`,
      color: 'positive',
      position: 'top',
    })

    await router.replace('/')
  } catch (error) {
    const responseData = error?.response?.data
    const message = error?.response
      ? (responseData?.errors?.username?.[0] ??
        responseData?.message ??
        'Login tidak dapat diproses.')
      : 'Tidak dapat terhubung ke server. Silakan coba kembali.'

    $q.notify({
      message,
      color: 'negative',
      position: 'top',
    })
  } finally {
    isLoading.value = false
  }
}

function showForgotInfo() {
  $q.notify({
    message: 'Silakan hubungi administrator klinik untuk pengaturan ulang password.',
    color: 'info',
    position: 'top',
    timeout: 3200,
  })
}
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  background: #f5f7fa;
}

.login-shell {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(460px, 0.88fr);
  min-height: 100vh;
  overflow: hidden;
}

.login-visual {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  isolation: isolate;

  &::after {
    position: absolute;
    z-index: 3;
    top: -5%;
    right: -83px;
    width: 166px;
    height: 110%;
    border-radius: 50%;
    background: #f5f7fa;
    content: '';
  }

  .clinic-photo,
  .visual-shade {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .clinic-photo {
    object-fit: cover;
    object-position: center;
    filter: brightness(1.04);
  }

  .visual-shade {
    z-index: 1;
    background: linear-gradient(
      90deg,
      rgba(16, 42, 67, 0.5) 0%,
      rgba(16, 42, 67, 0.28) 56%,
      rgba(16, 42, 67, 0.08) 100%
    );
  }
}

.reception-sign {
  position: absolute;
  z-index: 2;
  top: 19%;
  left: 26%;
  width: clamp(152px, 17vw, 238px);

  img {
    display: block;
    width: 100%;
    height: auto;
  }
}

.visual-content {
  position: relative;
  z-index: 2;
  display: flex;
  min-height: 100vh;
  height: 100%;
  flex-direction: column;
  justify-content: flex-end;
  padding: 50px clamp(44px, 6vw, 100px) 68px;
  color: #fff;
}

.visual-copy {
  max-width: 520px;
}

.eyebrow {
  margin: 0 0 13px;
  font-size: 0.77rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.visual-copy h1 {
  max-width: 480px;
  margin: 0;
  font-size: clamp(2.15rem, 3.2vw, 3.45rem);
  font-weight: 700;
  line-height: 1.16;
  letter-spacing: -0.025em;
}

.visual-description {
  max-width: 470px;
  margin: 20px 0 0;
  font-size: 1rem;
  line-height: 1.65;
  opacity: 0.9;
}

.login-panel {
  display: flex;
  min-width: 0;
  min-height: 100vh;
  flex-direction: column;
  justify-content: center;
  padding: 48px clamp(42px, 8vw, 130px) 34px clamp(56px, 9vw, 144px);
  background: #f5f7fa;
}

.form-wrap {
  width: 100%;
  max-width: 432px;
  margin: auto 0;
}

.form-brand {
  width: min(100%, 238px);
  margin-bottom: 39px;

  img {
    display: block;
    width: 100%;
    height: auto;
  }
}

.form-heading {
  margin-bottom: 32px;

  h2 {
    margin: 0;
    color: #102a43;
    font-size: clamp(1.75rem, 2.35vw, 2.25rem);
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.025em;
  }
}

.login-form {
  display: grid;
  gap: 18px;
}

.form-field :deep(.q-field__control) {
  min-height: 57px;
  border-radius: 9px;
  background: #fff;
}

.form-field :deep(.q-field__native),
.form-field :deep(.q-field__label) {
  color: #41536e;
}

.form-field :deep(.q-field__prepend),
.form-field :deep(.q-field__append) {
  color: #6d7d93;
}

.form-field :deep(.q-field--focused .q-field__control),
.form-options :deep(.q-checkbox__inner--truthy) {
  color: #195eaa;
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: -2px;
  color: #64748b;
  font-size: 0.87rem;
}

.forgot-password {
  padding: 4px 0;
  border: 0;
  background: transparent;
  color: #195eaa;
  cursor: pointer;
  font: inherit;
  font-weight: 600;
}

.forgot-password:hover,
.help-text a:hover {
  color: #102a43;
  text-decoration: underline;
}

.login-button {
  min-height: 56px;
  margin-top: 6px;
  border-radius: 9px;
  background: #195eaa !important;
  font-size: 0.98rem;
  font-weight: 700;
  letter-spacing: 0;
}

.help-text {
  margin: 25px 0 0;
  color: #64748b;
  font-size: 0.86rem;
  text-align: center;

  a {
    color: #195eaa;
    font-weight: 600;
    text-decoration: none;
  }
}

.copyright {
  margin: 30px 0 0;
  color: #64748b;
  font-size: 0.75rem;
  text-align: center;
}

@media (max-width: 1100px) {
  .login-shell {
    grid-template-columns: minmax(0, 0.96fr) minmax(420px, 1.04fr);
  }

  .login-visual::after {
    right: -59px;
    width: 120px;
  }

  .visual-content {
    padding: 40px 54px 55px;
  }

  .login-panel {
    padding-right: clamp(38px, 6vw, 80px);
    padding-left: clamp(53px, 8vw, 95px);
  }
}

@media (max-width: 760px) {
  .login-shell {
    display: block;
    min-height: 100dvh;
  }

  .login-visual {
    min-height: 260px;
    height: 36dvh;
    max-height: 300px;

    &::after {
      top: auto;
      right: -5%;
      bottom: -40px;
      width: 110%;
      height: 80px;
      border-radius: 50% 50% 0 0;
    }

    .visual-content {
      min-height: 0;
      height: 100%;
      justify-content: flex-start;
      padding: 28px 28px 62px;
    }

    .visual-description,
    .reception-sign {
      display: none;
    }

    .visual-copy h1 {
      max-width: 330px;
      font-size: clamp(1.65rem, 6.6vw, 2.1rem);
      line-height: 1.18;
    }

    .eyebrow {
      margin-bottom: 9px;
      font-size: 0.65rem;
    }
  }

  .login-panel {
    min-height: auto;
    padding: 0 28px 30px;
  }

  .form-wrap {
    max-width: none;
    margin: 0;
  }

  .form-heading {
    margin-bottom: 24px;
  }

  .form-brand {
    margin-top: 24px;
    margin-bottom: 25px;
  }

  .copyright {
    margin-top: 38px;
  }
}

@media (max-width: 380px) {
  .login-visual {
    min-height: 250px;
  }

  .login-panel {
    padding-right: 22px;
    padding-left: 22px;
  }

  .form-options {
    align-items: flex-start;
    gap: 8px;
    flex-direction: column;
  }
}
</style>
