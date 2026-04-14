<template>
  <div class="min-h-screen min-h-dvh bg-zinc-950 text-white flex flex-col">

    <!-- Topbar -->
    <header class="h-13 flex items-center px-4 shrink-0 sticky top-0 z-50 shadow-lg shadow-black/50" style="background: linear-gradient(135deg, #AF1D36 0%, #8f1830 100%)">
      <div class="flex items-center gap-3 w-full max-w-2xl mx-auto">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-white/90 shrink-0 drop-shadow" viewBox="0 0 24 24" fill="currentColor">
          <path d="M11 2h2v7h7v2h-7v11h-2V11H4V9h7z"/>
        </svg>
        <NuxtLink to="/" class="font-bold text-white text-base tracking-wide drop-shadow">Redime</NuxtLink>
        <div class="flex-1" />
        <!-- Desktop nav -->
        <nav class="hidden sm:flex items-center gap-1">
          <NuxtLink to="/" class="nav-top" active-class="nav-top-active" exact>Início</NuxtLink>
          <NuxtLink to="/pessoas" class="nav-top" active-class="nav-top-active">Pessoas</NuxtLink>
          <NuxtLink to="/roupas" class="nav-top" active-class="nav-top-active">Roupas</NuxtLink>
        </nav>
      </div>
    </header>

    <!-- Content -->
    <main class="flex-1 w-full max-w-2xl mx-auto px-4 py-5 pb-24 sm:pb-8">
      <NuxtPage :transition="{ name: 'page', mode: 'out-in' }" />
    </main>

    <!-- Bottom nav (mobile only) -->
    <nav class="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-zinc-900/95 backdrop-blur-md border-t border-zinc-800 pb-safe">
      <div class="flex">
        <NuxtLink to="/" class="bottom-nav-item" active-class="bottom-nav-active" exact>
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"/>
          </svg>
          <span>Início</span>
        </NuxtLink>
        <NuxtLink to="/pessoas" class="bottom-nav-item" active-class="bottom-nav-active">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
          </svg>
          <span>Pessoas</span>
        </NuxtLink>
        <NuxtLink to="/roupas" class="bottom-nav-item" active-class="bottom-nav-active">
          <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clip-rule="evenodd"/>
            <path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z"/>
          </svg>
          <span>Roupas</span>
        </NuxtLink>
      </div>
    </nav>
  </div>
</template>

<style scoped>
@reference "~/assets/css/main.css";

.nav-top {
  @apply px-3 py-1.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all;
}
.nav-top-active {
  @apply text-white bg-white/15 font-medium;
}
.bottom-nav-item {
  @apply flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-zinc-500 text-[10px] font-medium transition-all duration-200 active:scale-90;
}
.bottom-nav-active {
  @apply text-red-500;
  text-shadow: 0 0 12px rgb(175 29 54 / 0.7);
}
.bottom-nav-active svg {
  filter: drop-shadow(0 0 6px rgb(175 29 54 / 0.6));
}
</style>
