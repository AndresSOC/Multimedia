<template>
  <div class="truck-route" :style="{ width: roadW + 'px', height: roadH + 'px' }">
    <div class="sky"></div>
    <div class="clouds">
      <span class="cloud c1"></span>
      <span class="cloud c2"></span>
      <span class="cloud c3"></span>
    </div>
    <div class="sun"></div>
    <div class="stars">
      <span v-for="s in stars" :key="s.id" class="star"
            :style="{ left: s.x + '%', top: s.y + '%', animationDelay: s.d + 's' }"></span>
    </div>
    <div class="night-overlay"></div>
    <div class="ground"></div>

    <!-- warehouse -->
    <div class="warehouse-wrap" style="left:2px">
      <svg viewBox="0 0 256 256" width="28" height="28">
        <path d="M240,184h-8V57.9l9.67-2.08a8,8,0,1,0-3.35-15.64l-224,48A8,8,0,0,0,16,104a8.16,8.16,0,0,0,1.69-.18L24,102.47V184H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16Zm-56,0H72V168H184Zm0-32H72V136H184Z" fill="#94a3b8"/>
      </svg>
    </div>

    <!-- house (right) -->
    <div class="destination" style="right:4px">
      <svg viewBox="0 0 256 256" width="28" height="28">
        <path d="M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z" fill="#94a3b8"/>
      </svg>
    </div>

    <!-- ==================== VEHICLES ==================== -->

    <!-- 1. AIRPLANE -->
    <div class="vehicle airplane">
      <svg viewBox="0 0 256 256" width="36" height="36" fill="#94a3b8" class="veh-plane">
        <path d="M240,136v32a8,8,0,0,1-8,8,7.61,7.61,0,0,1-1.57-.16L156,161v23.73l17.66,17.65A8,8,0,0,1,176,208v24a8,8,0,0,1-11,7.43l-37-14.81L91,239.43A8,8,0,0,1,80,232V208a8,8,0,0,1,2.34-5.66L100,184.69V161L25.57,175.84A7.61,7.61,0,0,1,24,176a8,8,0,0,1-8-8V136a8,8,0,0,1,4.42-7.16L100,89.06V44a28,28,0,0,1,56,0V89.06l79.58,39.78A8,8,0,0,1,240,136Z"/>
        <rect class="air-pkg" x="100" y="115" width="56" height="28" rx="6" fill="#f59e0b" stroke="#d97706" stroke-width="3"/>
        <line x1="128" y1="115" x2="128" y2="143" stroke="#d97706" stroke-width="3"/>
        <line x1="100" y1="129" x2="156" y2="129" stroke="#d97706" stroke-width="3"/>
      </svg>
    </div>

    <!-- 2. TRUCK -->
    <div class="vehicle truck">
      <svg viewBox="0 0 256 256" width="36" height="36" fill="#818cf8" class="veh-truck">
        <path d="M255.43,117l-14-35A15.93,15.93,0,0,0,226.58,72H192V64a8,8,0,0,0-8-8H32A16,16,0,0,0,16,72V184a16,16,0,0,0,16,16H49a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A8.13,8.13,0,0,0,255.43,117ZM80,208a16,16,0,1,1,16-16A16,16,0,0,1,80,208ZM32,136V72H176v64Zm160,72a16,16,0,1,1,16-16A16,16,0,0,1,192,208Zm0-96V88h34.58l9.6,24Z"/>
        <rect class="truck-pkg" x="55" y="30" width="56" height="28" rx="6" fill="#f59e0b" stroke="#d97706" stroke-width="3"/>
        <line x1="83" y1="30" x2="83" y2="58" stroke="#d97706" stroke-width="3"/>
        <line x1="55" y1="44" x2="111" y2="44" stroke="#d97706" stroke-width="3"/>
      </svg>
    </div>

    <!-- 3. MOTORCYCLE -->
    <div class="vehicle motorcycle">
      <svg viewBox="0 0 256 256" width="36" height="36" fill="#c4b5fd" class="veh-moto">
        <path d="M216,120a41,41,0,0,0-6.6.55l-5.82-15.14A55.64,55.64,0,0,1,216,104a8,8,0,0,0,0-16H196.88L183.47,53.13A8,8,0,0,0,176,48H144a8,8,0,0,0,0,16h26.51l9.23,24H152c-18.5,0-33.5,4.31-43.37,12.46a16,16,0,0,1-16.76,2.07c-10.58-4.81-73.29-30.12-73.8-30.26a8,8,0,0,0-5,15.19S68.57,109.4,79.6,120.4A55.67,55.67,0,0,1,95.43,152H79.2a40,40,0,1,0,0,16h52.12a31.91,31.91,0,0,0,30.74-23.1,56,56,0,0,1,26.59-33.72l5.82,15.13A40,40,0,1,0,216,120ZM40,168H62.62a24,24,0,1,1,0-16H40a8,8,0,0,0,0,16Zm176,16a24,24,0,0,1-15.58-42.23l8.11,21.1a8,8,0,1,0,14.94-5.74L215.35,136l.65,0a24,24,0,0,1,0,48Z"/>
        <rect class="moto-pkg" x="100" y="24" width="44" height="24" rx="6" fill="#f59e0b" stroke="#d97706" stroke-width="3"/>
        <line x1="122" y1="24" x2="122" y2="48" stroke="#d97706" stroke-width="3"/>
      </svg>
    </div>

    <!-- 4. BICYCLE -->
    <div class="vehicle bicycle">
      <svg viewBox="0 0 256 256" width="36" height="36" fill="#fca5a5" class="veh-bike">
        <path d="M54.46,164.71,82.33,126.5a48,48,0,1,1-12.92-9.44L41.54,155.29a8,8,0,1,0,12.92,9.42ZM208,112a47.81,47.81,0,0,0-16.93,3.09L214.91,156A8,8,0,1,1,201.09,164l-23.83-40.86A48,48,0,1,0,208,112ZM165.93,72H192a8,8,0,0,1,8,8,8,8,0,0,0,16,0,24,24,0,0,0-24-24H152a8,8,0,0,0-6.91,12l11.65,20H99.26L82.91,60A8,8,0,0,0,76,56H48a8,8,0,0,0,0,16H71.41L85.12,95.51,69.41,117.06a47.87,47.87,0,0,1,12.92,9.44l11.59-15.9L125.09,164A8,8,0,1,0,138.91,156l-30.32-52h57.48l11.19,19.17a48.11,48.11,0,0,1,13.81-8.08Z"/>
        <rect class="bike-pkg" x="110" y="16" width="36" height="20" rx="5" fill="#f59e0b" stroke="#d97706" stroke-width="3"/>
        <line x1="128" y1="16" x2="128" y2="36" stroke="#d97706" stroke-width="3"/>
      </svg>
    </div>

    <!-- flashes -->
    <div class="flash pickup-flash">📦</div>
    <div class="flash dropoff-flash">📦</div>
  </div>
</template>

<script setup>
defineProps({ roadW: { type: Number, default: 180 }, roadH: { type: Number, default: 38 } })
const stars = [
  { id: 1, x: 10, y: 15, d: 0 }, { id: 2, x: 25, y: 8, d: 0.3 },
  { id: 3, x: 42, y: 18, d: 0.6 }, { id: 4, x: 60, y: 6, d: 0.2 },
  { id: 5, x: 75, y: 20, d: 0.5 }, { id: 6, x: 88, y: 10, d: 0.8 },
  { id: 7, x: 52, y: 14, d: 0.4 }, { id: 8, x: 68, y: 8, d: 0.7 },
]
</script>

<style scoped>
.truck-route {
  position: relative; flex-shrink: 0; border-radius: 8px; overflow: hidden;
  border: 1px solid rgba(0,0,0,0.06); background: transparent;
}

/* === SKY === */
.sky {
  position: absolute; inset: 0; z-index: 0;
  animation: skyCycle 24s linear infinite;
}
@keyframes skyCycle {
  0%, 20%  { background: linear-gradient(180deg, #7dd3fc 0%, #bae6fd 50%, #e0f2fe 100%); }
  30%      { background: linear-gradient(180deg, #fbbf24 0%, #fcd34d 40%, #fef3c7 100%); }
  42%      { background: linear-gradient(180deg, #475569 0%, #64748b 40%, #94a3b8 100%); }
  55%,100% { background: linear-gradient(180deg, #0f172a 0%, #1e293b 40%, #334155 100%); }
}

/* === CLOUDS === */
.clouds { position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; }
.cloud {
  position: absolute; background: rgba(255,255,255,0.5); border-radius: 20px;
  animation: floatCloud linear infinite;
}
.cloud::before, .cloud::after { content: ''; position: absolute; background: inherit; border-radius: 50%; }
.c1 { width: 26px; height: 7px; top: 4px; animation-duration: 18s; animation-delay: -5s; }
.c1::before { width: 9px; height: 9px; top: -5px; left: 4px; }
.c1::after  { width: 7px; height: 7px; top: -3px; left: 15px; }
.c2 { width: 20px; height: 5px; top: 8px; animation-duration: 22s; animation-delay: -12s; }
.c2::before { width: 7px; height: 7px; top: -4px; left: 3px; }
.c3 { width: 22px; height: 6px; top: 2px; animation-duration: 20s; }
.c3::before { width: 8px; height: 8px; top: -5px; left: 5px; }

@keyframes floatCloud { 0% { left: -15%; } 100% { left: 110%; } }

/* === SUN === */
.sun {
  position: absolute; z-index: 1; pointer-events: none;
  width: 14px; height: 14px; border-radius: 50%;
  background: #fbbf24; box-shadow: 0 0 12px 4px rgba(251,191,36,0.3);
  animation: sunPath 24s linear infinite;
}
@keyframes sunPath {
  0%   { left: 6%;  top: 6px;  opacity: 1; }
  25%  { left: 28%; top: 3px;  opacity: 1; background: #f59e0b; box-shadow: 0 0 16px 6px rgba(245,158,11,0.3); }
  40%  { left: 52%; top: 6px;  opacity: 0.85; background: #ea580c; box-shadow: 0 0 14px 5px rgba(234,88,12,0.3); }
  52%  { left: 70%; top: 16px; opacity: 0.35; background: #dc2626; box-shadow: 0 0 8px 3px rgba(220,38,38,0.3); }
  58%  { left: 85%; top: 30px; opacity: 0; }
  100% { left: 90%; top: 35px; opacity: 0; }
}

/* === NIGHT === */
.night-overlay {
  position: absolute; inset: 0; z-index: 1; pointer-events: none;
  animation: darken 24s linear infinite;
}
@keyframes darken {
  0%, 42% { background: transparent; }
  52%     { background: rgba(0,0,20,0.15); }
  60%     { background: rgba(0,0,20,0.3); }
  70%,100%{ background: rgba(0,0,20,0.45); }
}

.stars { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
.star { position: absolute; width: 2px; height: 2px; border-radius: 50%; background: #fff;
  animation: starTwinkle 24s linear infinite; }
@keyframes starTwinkle { 0%, 52% { opacity: 0; } 60%, 100% { opacity: 0.8; } }

.ground {
  position: absolute; bottom: 0; left: 0; right: 0; height: 6px; z-index: 2;
  background: linear-gradient(180deg, rgba(148,163,184,0.08) 0%, rgba(148,163,184,0.15) 100%);
}

.warehouse-wrap { position: absolute; bottom: 0; z-index: 4; }
.destination { position: absolute; bottom: 0; z-index: 4; }

/* === FLASHES === */
.flash { position: absolute; bottom: 24px; font-size: 14px; z-index: 5; opacity: 0; pointer-events: none; }
.pickup-flash { left: 8px; animation: pickupFlash 24s ease-in-out infinite; }
.dropoff-flash { right: 8px; animation: dropoffFlash 24s ease-in-out infinite; }

@keyframes pickupFlash {
  0%, 3%  { opacity: 0; } 5%, 9%  { opacity: 1; } 11%, 100% { opacity: 0; }
  27%, 30% { opacity: 1; } 32%, 100% { opacity: 0; }
  52%, 55% { opacity: 1; } 57%, 100% { opacity: 0; }
  78%, 81% { opacity: 1; } 83%, 100% { opacity: 0; }
}
@keyframes dropoffFlash {
  0%, 18% { opacity: 0; } 20%, 24% { opacity: 1; } 26%, 100% { opacity: 0; }
  43%, 47% { opacity: 1; } 49%, 100% { opacity: 0; }
  68%, 72% { opacity: 1; } 74%, 100% { opacity: 0; }
  93%, 97% { opacity: 1; } 99%, 100% { opacity: 0; }
}

/* === VEHICLES === */
.vehicle { position: absolute; z-index: 3; pointer-events: none; }
.vehicle svg { filter: drop-shadow(0 0 2px rgba(255,255,255,0.2)); }

/* 1. AIRPLANE */
.airplane { top: 3px; animation: flyPlane 24s ease-in-out infinite; }
.airplane svg { transform: rotate(60deg); }
.airplane .air-pkg { animation: airPkg 24s ease-in-out infinite; transform-origin: center; }
@keyframes flyPlane {
  0%, 3%   { left: 180px; opacity: 0; }
  5%, 7%   { left: 16px;  opacity: 1; }
  18%, 20% { left: 108px; opacity: 1; }
  24%, 100% { left: 180px; opacity: 0; }
}
@keyframes airPkg { 0%,6%{opacity:0;transform:scale(0.5)} 8%,18%{opacity:1;transform:scale(1)} 20%,100%{opacity:0;transform:scale(0.5)} }

/* 2. TRUCK */
.truck { bottom: 0; animation: driveTruck 24s ease-in-out infinite; }
.truck .truck-pkg { animation: truckPkg 24s ease-in-out infinite; transform-origin: center; }
@keyframes driveTruck {
  0%,27%{left:180px;opacity:0} 29%,31%{left:20px;opacity:1} 41%,43%{left:110px;opacity:1} 47%,100%{left:180px;opacity:0}
}
@keyframes truckPkg { 0%,27%{opacity:0;transform:scale(.5)} 29%,43%{opacity:1;transform:scale(1)} 45%,100%{opacity:0;transform:scale(.5)} }

/* 3. MOTORCYCLE */
.motorcycle { bottom: 0; animation: driveMoto 24s ease-in-out infinite; }
.motorcycle .moto-pkg { animation: motoPkg 24s ease-in-out infinite; transform-origin: center; }
@keyframes driveMoto {
  0%,52%{left:180px;opacity:0} 54%,56%{left:20px;opacity:1} 64%,66%{left:110px;opacity:1} 70%,100%{left:180px;opacity:0}
}
@keyframes motoPkg { 0%,53%{opacity:0;transform:scale(.5)} 55%,66%{opacity:1;transform:scale(1)} 68%,100%{opacity:0;transform:scale(.5)} }

/* 4. BICYCLE */
.bicycle { bottom: 0; animation: driveBike 24s ease-in-out infinite; }
.bicycle .bike-pkg { animation: bikePkg 24s ease-in-out infinite; transform-origin: center; }
@keyframes driveBike {
  0%,77%{left:180px;opacity:0} 79%,81%{left:20px;opacity:1} 89%,91%{left:110px;opacity:1} 95%,100%{left:180px;opacity:0}
}
@keyframes bikePkg { 0%,77%{opacity:0;transform:scale(.5)} 79%,90%{opacity:1;transform:scale(1)} 92%,100%{opacity:0;transform:scale(.5)} }
</style>
