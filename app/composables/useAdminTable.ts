/**
 * CRUD одной таблицы для страниц админки: список, сохранение, удаление, порядок (sort).
 */
export function useAdminTable<T extends { id?: string, sort?: number }>(table: string, opts: { order?: string, ascending?: boolean } = {}) {
  const rows = ref<T[]>([]) as Ref<T[]>
  const loading = ref(false)
  const notify = useAdminNotify()

  async function load() {
    loading.value = true
    try {
      let q = useAdminDb().from(table).select('*')
      if (opts.order) q = q.order(opts.order, { ascending: opts.ascending ?? true })
      else q = q.order('sort').order('created_at')
      const { data, error } = await q
      if (error) throw error
      rows.value = (data || []) as T[]
    } catch (e) {
      notify.fail(e)
    } finally {
      loading.value = false
    }
  }

  /** insert или update по id; возвращает сохранённую строку */
  async function save(row: T): Promise<T | null> {
    try {
      const db = useAdminDb().from(table)
      const { id, ...rest } = row as T & { created_at?: string }
      delete (rest as { created_at?: string }).created_at
      const res = id
        ? await db.update(rest).eq('id', id).select().single()
        : await db.insert({ ...rest, sort: rest.sort ?? rows.value.length }).select().single()
      if (res.error) throw res.error
      notify.ok('Сохранено')
      await load()
      return res.data as T
    } catch (e) {
      notify.fail(e)
      return null
    }
  }

  async function patch(id: string, values: Partial<T>, message = 'Сохранено') {
    try {
      const { error } = await useAdminDb().from(table).update(values as Record<string, unknown>).eq('id', id)
      if (error) throw error
      notify.ok(message)
      await load()
    } catch (e) {
      notify.fail(e)
    }
  }

  async function remove(id: string) {
    try {
      const { error } = await useAdminDb().from(table).delete().eq('id', id)
      if (error) throw error
      notify.ok('Удалено')
      await load()
    } catch (e) {
      notify.fail(e)
    }
  }

  /** Сдвиг строки вверх/вниз: перенумеровывает sort у всего списка */
  async function move(index: number, dir: -1 | 1) {
    const j = index + dir
    if (j < 0 || j >= rows.value.length) return
    const list = [...rows.value]
    const [item] = list.splice(index, 1)
    list.splice(j, 0, item!)
    rows.value = list
    try {
      const db = useAdminDb()
      await Promise.all(list.map((r, i) => r.id && r.sort !== i
        ? db.from(table).update({ sort: i }).eq('id', r.id)
        : null))
      list.forEach((r, i) => (r.sort = i))
    } catch (e) {
      notify.fail(e)
      await load()
    }
  }

  return { rows, loading, load, save, patch, remove, move }
}
