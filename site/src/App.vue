<script setup>
import SiteNav from './components/SiteNav.vue'
import SiteHero from './components/SiteHero.vue'
import Architecture from './components/Architecture.vue'
import FeatureGrid from './components/FeatureGrid.vue'
import CodeTabs from './components/CodeTabs.vue'
import QuickStart from './components/QuickStart.vue'
import DeployCards from './components/DeployCards.vue'
import InstallTable from './components/InstallTable.vue'
import SiteFooter from './components/SiteFooter.vue'
</script>

<template>
  <SiteNav />
  <main>
    <SiteHero />
    <Architecture />
    <FeatureGrid />
    <CodeTabs />
    <QuickStart />
    <DeployCards />
    <InstallTable />
  </main>
  <SiteFooter />
</template>
