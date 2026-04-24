<template>
  <section class="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-6 sm:px-8">
    <header class="animate-rise rounded-3xl border border-slate-700/70 bg-slate-900/70 p-6 shadow-2xl backdrop-blur">
      <p class="text-xs font-semibold uppercase tracking-[0.24em] text-ocean">Enterprise Field Intelligence</p>
      <h1 class="mt-2 text-2xl font-bold text-white sm:text-3xl">Spatial Documentation Console</h1>
      <p class="mt-2 text-sm text-slate-300">Capture foto bergeotag, klasifikasikan zona otomatis, lalu kirim notifikasi enterprise saat sinyal tersedia.</p>
      <div class="mt-4 flex flex-wrap gap-3 text-xs text-slate-200">
        <span class="rounded-full bg-emerald-500/20 px-3 py-1">Offline Queue: {{ store.pendingCount }}</span>
        <span class="rounded-full bg-sky-500/20 px-3 py-1">Records: {{ store.records.length }}</span>
      </div>
    </header>

    <article class="mt-5 animate-rise rounded-3xl border border-slate-700/70 bg-slate-900/70 p-6 shadow-xl backdrop-blur">
      <label class="text-xs font-medium uppercase tracking-[0.2em] text-slate-300">Field User ID</label>
      <input
        v-model="userId"
        class="mt-2 w-full rounded-xl border border-slate-600 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none ring-ocean transition focus:ring"
        placeholder="contoh: sales-jatim-03"
      />

      <button
        class="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-ocean to-mint px-4 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="store.isBusy || !userId"
        @click="handleCapture"
      >
        {{ store.isBusy ? 'Memproses...' : 'Ambil Foto & Analisa Lokasi' }}
      </button>

      <div v-if="store.isLoadingLocation" class="mt-4 space-y-2">
        <div class="shimmer h-4 w-full animate-shimmer rounded"></div>
        <div class="shimmer h-4 w-11/12 animate-shimmer rounded"></div>
        <div class="shimmer h-4 w-4/5 animate-shimmer rounded"></div>
      </div>

      <p v-if="store.errorMessage" class="mt-3 rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-200">
        {{ store.errorMessage }}
      </p>
    </article>

    <section class="mt-5 grid gap-3 pb-8">
      <article
        v-for="record in store.records.slice(0, 6)"
        :key="record.id"
        class="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4 text-sm text-slate-200"
      >
        <p class="font-semibold text-white">{{ record.zoneType }} • {{ record.distanceFromLastKm }} km</p>
        <p class="mt-1 text-xs">{{ record.address.fullAddress }}</p>
        <p class="mt-1 text-xs text-slate-400">{{ record.createdAtIso }} • {{ record.synced ? 'Synced' : 'Queued' }}</p>
      </article>
    </section>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useFieldStore } from '@/stores/fieldStore';

const store = useFieldStore();
const userId = ref('enterprise-user-01');

onMounted(async () => {
  await store.init();
  await store.syncPending();
});

const handleCapture = async () => {
  await store.captureField({ userId: userId.value.trim() });
};
</script>
