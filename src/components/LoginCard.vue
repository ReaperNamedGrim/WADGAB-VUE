<template>
    <form class="login-card" @submit.prevent>
        <div class="login-card__into">
            <h1 class="login-card__title">Welcome back</h1>
            <p class="login-card__text">Log in to see the latest posts.</p>
        </div>

        <FormField id="email" label="Email" type="email" placeholder="Email" v-model="email"/>
        <FormField id="password" label="Password" type="password" placeholder="Password" v-model="password"/>

        <p v-if="error" class="login-card__error">{{ error }}</p>

        <div class="login-card__actions">
            <button
                class="login-card__button"
                type="button"
                @click="handleSubmit"
            >
                Login
            </button>
            <button
                class="login-card__button login-card__button--secondary"
                type="button"
                @click="$router.push('/signup')"
            >
                Signup
            </button>
        </div>
    </form>
</template>

<script>
import FormField from './FormField.vue'
import auth from '@/auth'

export default {
    name: "LoginCard",
    components: { FormField },
    data() {
        return { email: "", password: "", error: "" }
    },
    methods: {
        async handleSubmit() {
            this.error = ""

            try {
                await auth.login(this.email.trim(), this.password)
                this.$router.push('/')
            } catch (err) {
                this.error = err.message
            }
        }
    }
}
</script>

<style scoped>
.login-card {
    display: flex;
    flex-direction: column;
    align-self: center;
    gap: 18px;
    width: 100%;
    max-width: 440px;
    padding: 24px 20px;
    border-radius: var(--radius-xl);
    background-color: var(--glass-bg-strong);
    border: 1px solid var(--glass-line);
    -webkit-backdrop-filter: blur(22px) saturate(170%);
    backdrop-filter: blur(22px) saturate(170%);
    box-shadow: 0 12px 48px rgb(0 0 0 / 0.4);
}

.login-card__intro {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.login-card__title {
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.2;
}

.login-card__text {
    font-size: 14px;
    color: var(--color-text-muted);
}

.login-card__actions {
    display: flex;
    gap: 12px;
}

.login-card__button {
    min-height: 48px;
    border: none;
    border-radius: var(--radius-pill);
    background-color: var(--color-accent);
    box-shadow: 0 6px 20px rgb(94 234 212 / 0.3);
    font-size: 16px;
    font-weight: 600;
    color: var(--color-accent-ink);
    cursor: pointer;
    transition: background-color 200ms ease-in-out;
}

.login-card__button:hover {
    background-color: var(--color-accent-hover);
}

.login-card__actions, .login-card__button {
    flex: 1;
}

.login-card__button--secondary {
    background-color: transparent;
    border: 1px solid var(--glass-line);
    box-shadow: none;
    color: inherit;
}

.login-card__error {
    color: var(--color-error-text);
    font-size: 14px;
}

.login-card__error-title {
    font-weight: 600;
    margin-bottom: 4px;
}

.login-card__error-list {
    margin: 0;
    padding-left: 18px;
}

@media only screen and (width >= 640px) {
    .login-card {
        gap: 20px;
        padding: 36px;
        border-radius: 28px;
    }

    .login-card__title {
        font-size: 30px;
    }

    .login-card__text {
        font-size: 15px;
    }
}
</style>
