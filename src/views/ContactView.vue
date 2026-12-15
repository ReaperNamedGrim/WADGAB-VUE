<template>
  <section class="contact">
    <div class="contact__card">
      <h1 class="contact__title">Contact us</h1>
      <p class="contact__text">Questions or feedback about WADBook? Get in touch.</p>
      <ul class="contact__list">
        <li>Email: <a href="mailto:support@wadbook.example">support@wadbook.example</a></li>
        <li>Phone: +372 555 0123</li>
        <li>Address: Narva mnt 18, 51009 Tartu, Estonia</li>
      </ul>
    </div>
  </section>
</template>

<script>
export default {
  name: 'ContactView'
};
</script>

<style scoped>
.contact {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 16px;
}

.contact__card {
  width: 100%;
  max-width: 480px;
  padding: 28px 24px;
  border-radius: var(--radius-lg);
  background-color: var(--glass-bg);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-line);
  box-shadow: var(--glass-shadow);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contact__title {
  margin: 0;
  text-align: center;
  font-size: 1.35rem;
  color: var(--color-text-strong);
}

.contact__text {
  margin: 0;
  color: var(--color-text-soft);
}

.contact__list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--color-text-strong);
}

.contact__list a {
  color: var(--color-accent);
}
</style>
