<script setup lang="ts">
/**
 * Экран после заявки: «Что дальше» (нить из трёх шагов) + карточка оплаты по ссылке ЮKassa.
 * Ссылка без фиксированной суммы, поэтому объясняем, какую сумму вводить, и даём
 * «Я оплатил(а)» — организаторы получают в Telegram, кто, за что и сколько.
 * Нет ссылки для этого типа услуги — остаётся только путь «обсудить с экспертом».
 */
import type { PayIntent, PayKind } from '~/composables/useQuiz'

const props = defineProps<{
  kind: PayKind
  service: string
  /** Ориентир суммы из карточки («от 4 500 ₽»), может быть пустым */
  price?: string
  intent: PayIntent
}>()

const { reportPaid } = useQuiz()
const href = computed(() => useSiteSettings().payLinks[props.kind])
const isTour = computed(() => props.kind === 'tour')

const stage = ref<'idle' | 'opened' | 'sending' | 'reported'>('idle')
const amount = ref('')
const error = ref<string | null>(null)

const AGREE: Record<PayKind, string> = {
  yagya: 'Эксперт напишет вам, согласует день обряда и назовёт сумму.',
  consult: 'Эксперт напишет вам, согласует время встречи и назовёт сумму.',
  tour: 'Эксперт напишет вам, расскажет о программе и датах и назовёт стоимость сопровождения.'
}
const CONFIRM: Record<PayKind, string> = {
  yagya: 'Эксперт сверит оплату и подтвердит день обряда.',
  consult: 'Эксперт сверит оплату и согласует время встречи.',
  tour: 'Эксперт сверит оплату и пришлёт программу и даты.'
}

// «Оплатить сразу»: оплата идёт вторым шагом, эксперт подтверждает после неё
const path = computed(() => {
  const pay = {
    t: 'Оплата онлайн',
    d: href.value ? 'По ссылке ЮKassa. Сумму вы вводите сами.' : 'Эксперт подскажет, как удобнее оплатить.'
  }
  if (props.intent === 'now' && href.value) {
    return [{ ...pay, next: true }, { t: 'Подтверждение', d: CONFIRM[props.kind], next: false }]
  }
  return [{ t: 'Согласуете детали', d: AGREE[props.kind], next: true }, { ...pay, next: false }]
})

async function sendPaid() {
  stage.value = 'sending'
  error.value = null
  try {
    await reportPaid(amount.value)
    stage.value = 'reported'
  } catch {
    stage.value = 'opened'
    error.value = 'Сообщение не ушло. Попробуйте ещё раз или напишите эксперту в Telegram.'
  }
}
</script>

<template>
  <div class="pstep" :class="{ 'pstep-now': intent === 'now' && href }">
    <ol class="pstep-path" aria-label="Что дальше">
      <li class="is-done">
        <b>Заявка у эксперта</b>
        <span>{{ service }}</span>
      </li>
      <li v-for="p in path" :key="p.t" :class="{ 'is-next': p.next }">
        <b>{{ p.t }}</b>
        <span>{{ p.d }}</span>
      </li>
    </ol>

    <section v-if="href" class="pstep-pay" aria-labelledby="pstep-pay-title">
      <template v-if="stage === 'idle'">
        <p id="pstep-pay-title" class="pstep-pay-title">
          {{ intent === 'now' ? 'Оплатить сейчас' : 'Сумма уже известна? Можно оплатить сейчас' }}
        </p>
        <dl class="pstep-facts">
          <div>
            <dt>За что</dt>
            <dd>{{ isTour ? `Сопровождение: ${service}` : service }}</dd>
          </div>
          <div>
            <dt>Сумма</dt>
            <dd v-if="price">
              {{ price }}. Точную сумму назовёт эксперт
            </dd>
            <dd v-else>
              Та, что назвал эксперт
            </dd>
          </div>
        </dl>
        <p v-if="isTour" class="pstep-note">
          Оплачивается разработка маршрута и сопровождение. Билеты и отели вы оплачиваете отдельно.
        </p>
        <a class="pstep-btn" :href="href" target="_blank" rel="noopener" @click="stage = 'opened'">
          Оплатить в ЮKassa<AppIcon name="arrow" :sw="2" />
        </a>
        <p class="pstep-small">
          Откроется страница ЮKassa в новой вкладке: введите сумму и оплатите удобным способом.
          Оплачивая, вы принимаете <NuxtLink to="/docs/terms" target="_blank">условия</NuxtLink>.
        </p>
      </template>

      <template v-else-if="stage !== 'reported'">
        <p id="pstep-pay-title" class="pstep-pay-title">
          Оплатили? Сообщите нам
        </p>
        <p class="pstep-small" style="margin-top:0">
          Ссылка ЮKassa не знает, от кого платёж. Одно нажатие, и эксперт сразу найдёт вашу оплату.
        </p>
        <div class="qfield" style="margin:12px 0 10px">
          <label for="pstep-amount">Сколько оплатили (необязательно)</label>
          <input id="pstep-amount" v-model="amount" type="text" inputmode="decimal" placeholder="Например, 4 500 ₽">
        </div>
        <p v-if="error" class="pstep-small" style="color:var(--vermilion);margin-top:0">
          {{ error }}
        </p>
        <button class="pstep-btn" :disabled="stage === 'sending'" @click="sendPaid">
          {{ stage === 'sending' ? 'Отправляем…' : 'Готово, я оплатил(а)' }}
        </button>
        <a class="pstep-again" :href="href" target="_blank" rel="noopener">Открыть оплату ещё раз</a>
      </template>

      <div v-else class="pstep-done" role="status">
        <p class="pstep-pay-title">
          Спасибо, мы получили сообщение об оплате
        </p>
        <p class="pstep-small" style="margin-top:4px">
          Эксперт сверит платёж и подтвердит его в сообщении.
        </p>
      </div>
    </section>
  </div>
</template>
