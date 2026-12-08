<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { z } from 'zod'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Select from 'primevue/select'
import MultiSelect from 'primevue/multiselect'
import AutoComplete from 'primevue/autocomplete'
import DatePicker from 'primevue/datepicker'
import FloatLabel from 'primevue/floatlabel'
import IconField from 'primevue/iconfield'
import CampoIcone from '@/components/CampoIcone.vue'
import Message from 'primevue/message'
import Button from 'primevue/button'
import IconButton from '@/components/IconButton.vue'
import CadastroItemFormDialog from '@/components/CadastroItemFormDialog.vue'
import { criancasApi } from '@/api/criancas.api'
import { pessoasApi } from '@/api/pessoas.api'
import { oficinasApi } from '@/api/oficinas.api'
import { socialApi } from '@/api/social.api'
import { useNotify } from '@/composables/useNotify'
import { useBuscaRemota } from '@/composables/useBuscaRemota'
import { parseLocalDate, toISODate } from '@/utils/date'

const props = defineProps({
  modelValue: Boolean,
  crianca: { type: Object, default: null },
})

const emit = defineEmits(['update:modelValue', 'saved'])

const { notify } = useNotify()

const dialog = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const isEditing = computed(() => !!props.crianca)
const loading = ref(false)
const hoje = new Date()

const opcoes = reactive({ escolas: [], oficinas: [] })
const dados = reactive({
  data_nascimento: null,
  escola_id: null,
  responsaveis: [], // [{ id, nome }]
  oficina_ids: [],
})
const initialValues = ref({ nome: '', responsavel_nome: '', responsavel_telefone: '', observacoes: '' })
const novaEscolaOpen = ref(false)

const semFicha = computed(() => dados.responsaveis.length === 0)

// Busca no servidor só o que foi digitado, sem quem já foi escolhido (com mais de mil cadastros, carregar tudo travava a tela).
const { sugestoes: sugestoesResponsavel, onComplete: buscarResponsavel, limpar: limparSugestoes } = useBuscaRemota(
  (termo, limite) => pessoasApi.list(termo, limite),
  { ignorar: () => dados.responsaveis.map((r) => r.id) },
)

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    const c = props.crianca
    initialValues.value = {
      nome: c?.nome ?? '',
      responsavel_nome: c?.responsavel_nome ?? '',
      responsavel_telefone: c?.responsavel_telefone ?? '',
      observacoes: c?.observacoes ?? '',
    }
    Object.assign(dados, {
      data_nascimento: c?.data_nascimento ? parseLocalDate(c.data_nascimento) : null,
      escola_id: c?.escola_id ?? null,
      responsaveis: c?.responsaveis?.map((r) => ({ id: r.id, nome: r.nome })) ?? [],
      oficina_ids: c?.oficinas?.map((o) => o.id) ?? [],
    })
    limparSugestoes()
    try {
      const [escolas, oficinas] = await Promise.all([
        socialApi.listCadastro('escolas'),
        oficinasApi.list(),
      ])
      opcoes.escolas = escolas.data
      // Oficina encerrada só aparece se a criança ainda estiver nela.
      opcoes.oficinas = oficinas.data.filter((o) => o.ativa || dados.oficina_ids.includes(o.id))
    } catch {
      notify('Erro ao carregar as opções do cadastro', 'error')
    }
  },
)

function onEscolaCriada(item) {
  if (!opcoes.escolas.some((e) => e.id === item.id)) {
    opcoes.escolas.push(item)
    opcoes.escolas.sort((a, b) => a.nome.localeCompare(b.nome))
  }
  dados.escola_id = item.id
}

async function handleSubmit({ valid, values }) {
  if (!valid) return
  if (semFicha.value && !values.responsavel_nome?.trim()) {
    notify('Escolha o responsável cadastrado ou digite o nome do responsável', 'info')
    return
  }
  loading.value = true
  try {
    const data = {
      nome: values.nome.trim(),
      data_nascimento: toISODate(dados.data_nascimento),
      escola_id: dados.escola_id,
      responsavel_ids: dados.responsaveis.map((r) => r.id),
      responsavel_nome: semFicha.value ? values.responsavel_nome?.trim() || null : null,
      responsavel_telefone: semFicha.value ? values.responsavel_telefone?.trim() || null : null,
      observacoes: values.observacoes?.trim() || null,
      oficina_ids: dados.oficina_ids,
    }
    const { data: salva } = isEditing.value
      ? await criancasApi.update(props.crianca.id, data)
      : await criancasApi.create(data)
    emit('saved', salva, isEditing.value)
    dialog.value = false
  } catch (err) {
    notify(err?.response?.data?.message ?? 'Erro ao salvar criança', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog v-model:visible="dialog" modal :draggable="false" :style="{ width: '560px' }" :breakpoints="{ '600px': '95vw' }">
    <template #header>
      <span class="font-bold">{{ isEditing ? 'Editar Criança' : 'Nova Criança' }}</span>
    </template>
    <template #closebutton>
      <IconButton icon="pi pi-times" aria-label="Fechar" @click="dialog = false" />
    </template>

    <Form v-slot="$form" :resolver="resolver" :initialValues="initialValues" @submit="handleSubmit" class="crianca-form">
      <div>
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="pessoa" />
            <InputText id="crianca-nome" name="nome" fluid autofocus />
          </IconField>
          <label for="crianca-nome">Nome completo</label>
        </FloatLabel>
        <Message v-if="$form.nome?.invalid" severity="error" variant="simple" class="mt-1">
          {{ $form.nome.error?.message }}
        </Message>
      </div>

      <div class="grade">
        <FloatLabel variant="in">
          <IconField>
            <CampoIcone campo="nascimento" />
            <DatePicker
              v-model="dados.data_nascimento"
              inputId="crianca-nasc"
              dateFormat="dd/mm/yy"
              :maxDate="hoje"
              showIcon
              iconDisplay="input"
              fluid
            />
          </IconField>
          <label for="crianca-nasc">Data de nascimento</label>
        </FloatLabel>
        <div class="com-botao">
          <FloatLabel variant="in" class="flex-1">
            <IconField>
              <CampoIcone campo="escola" />
              <Select
                v-model="dados.escola_id"
                inputId="crianca-escola"
                :options="opcoes.escolas"
                optionLabel="nome"
                optionValue="id"
                filter
                showClear
                fluid
              />
            </IconField>
            <label for="crianca-escola">Onde estuda</label>
          </FloatLabel>
          <IconButton tipo="grava" icon="pi pi-plus" aria-label="Outra escola (cadastrar)" @click="novaEscolaOpen = true" />
        </div>
      </div>

      <h3 class="secao-titulo"><i class="pi pi-users" /> Responsável</h3>
      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="responsaveis" />
          <AutoComplete
            v-model="dados.responsaveis"
            inputId="crianca-responsaveis"
            :suggestions="sugestoesResponsavel"
            optionLabel="nome"
            multiple
            :minLength="2"
            :delay="350"
            forceSelection
            fluid
            emptySearchMessage="Ninguém com esse nome. Se a família não tem ficha, deixe vazio e preencha abaixo"
            @complete="buscarResponsavel"
          />
        </IconField>
        <label for="crianca-responsaveis">Responsável com ficha (digite o nome)</label>
      </FloatLabel>

      <template v-if="semFicha">
        <p class="ajuda">Se a família não tem ficha no social, informe o contato do responsável:</p>
        <div class="grade">
          <FloatLabel variant="in">
            <IconField>
              <CampoIcone campo="pessoa" />
              <InputText id="crianca-resp-nome" name="responsavel_nome" fluid />
            </IconField>
            <label for="crianca-resp-nome">Nome do responsável</label>
          </FloatLabel>
          <FloatLabel variant="in">
            <IconField>
              <CampoIcone campo="telefone" />
              <InputText id="crianca-resp-tel" name="responsavel_telefone" fluid />
            </IconField>
            <label for="crianca-resp-tel">Telefone do responsável</label>
          </FloatLabel>
        </div>
      </template>

      <h3 class="secao-titulo"><i class="pi pi-palette" /> Oficinas</h3>
      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="oficina" />
          <MultiSelect
            v-model="dados.oficina_ids"
            inputId="crianca-oficinas"
            :options="opcoes.oficinas"
            optionLabel="nome"
            optionValue="id"
            display="chip"
            filter
            fluid
            emptyMessage="Nenhuma oficina cadastrada (menu Oficinas)"
          />
        </IconField>
        <label for="crianca-oficinas">Inscrita nas oficinas</label>
      </FloatLabel>

      <FloatLabel variant="in">
        <IconField>
          <CampoIcone campo="texto" />
          <Textarea id="crianca-obs" name="observacoes" rows="2" autoResize fluid />
        </IconField>
        <label for="crianca-obs">Observações (alergias, autorização de imagem...)</label>
      </FloatLabel>

      <div class="actions-row">
        <Button label="Cancelar" severity="danger" class="flex-1" @click="dialog = false" />
        <Button type="submit" :label="isEditing ? 'Salvar' : 'Cadastrar'" severity="success" :loading="loading" class="flex-1" />
      </div>
    </Form>

    <CadastroItemFormDialog
      v-model="novaEscolaOpen"
      tipo="escolas"
      titulo="Nova escola"
      label="Nome da escola"
      @saved="onEscolaCriada"
    />
  </Dialog>
</template>

<style scoped>
.crianca-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.grade {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

@media (max-width: 560px) {
  .grade {
    grid-template-columns: 1fr;
  }
}

.com-botao {
  display: flex;
  align-items: center;
  gap: 4px;
}

.secao-titulo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 700;
  margin-top: 4px;
}

.ajuda {
  font-size: 13px;
  color: var(--p-text-muted-color);
  margin: -4px 0 0;
}

.actions-row {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.flex-1 {
  flex: 1;
}
</style>
