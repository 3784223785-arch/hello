<template>
  <div class="admin-page">
    <main class="main-content">
      <!-- 顶部标题栏 -->
      <div class="top-title">
        <button class="back-home" @click="goDashboard">
          ← 返回 / 用户管理
        </button>
      </div>

      <div class="user-card">
        <!-- 搜索区域 -->
        <div class="search-row">
          <el-input
            v-model="keyword"
            placeholder="用户名：请输入用户名"
            class="search-input"
          />

          <el-select
            v-model="roleFilter"
            placeholder="全部角色"
            class="role-select"
          >
            <el-option label="全部角色" value="全部" />
            <el-option label="用户" value="用户" />
            <el-option label="管理员" value="管理员" />
          </el-select>
        </div>

        <!-- 表格区域 -->
        <div class="table-wrapper">
          <table class="user-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>用户名</th>
                <th>培养层次</th>
                <th>角色</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(user, index) in paginatedUsers" :key="user.id">
                <td>{{ (currentPage - 1) * pageSize + index + 1 }}</td>
                <td>{{ user.username }}</td>
                <td>{{ user.level }}</td>
                <td>{{ user.role }}</td>
                <td>
                  <span :class="user.status === '在线' ? 'online' : 'offline'">
                    {{ user.status }}
                  </span>
                </td>
                <td>
                  <div class="action-cell">
                    <button class="edit-btn" @click="editUser(user)">
                      编辑
                    </button>
                    <button class="delete-btn" @click="deleteUser(user.id)">
                      删除
                    </button>
                    <button class="reset-btn" @click="resetPassword(user)">
                      重置密码
                    </button>
                  </div>
                </td>
              </tr>

              <tr v-if="paginatedUsers.length === 0">
                <td colspan="6" class="empty-row">
                  暂无用户数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 分页区域 -->
        <div class="page-row">
          <span
            class="page-text"
            :title="'最后一页：第 ' + totalPages + ' 页'"
          >
            page
          </span>

          <button
            class="page-btn"
            :disabled="currentPage === 1"
            @click="prevPage"
          >
            &lt;
          </button>

          <span class="page-number">
            {{ currentPage }} / {{ totalPages }}
          </span>

          <button
            class="page-btn"
            :disabled="currentPage === totalPages"
            @click="nextPage"
          >
            &gt;
          </button>

          <span class="goto-text">goto</span>

          <input
            v-model="gotoPageInput"
            class="page-input"
            @keyup.enter="goToPage"
            @blur="goToPage"
          />

          <span class="total-text">
            共 {{ filteredUsers.length }} 条
          </span>
        </div>
      </div>
    </main>

    <!-- 编辑用户弹窗 -->
    <el-dialog v-model="editVisible" title="编辑用户" width="520px">
      <el-input
        v-model="currentUser.username"
        placeholder="用户名"
        class="dialog-input"
      />

      <el-select
        v-model="currentUser.level"
        placeholder="培养层次"
        class="dialog-input"
      >
        <el-option label="本科" value="本科" />
        <el-option label="硕士" value="硕士" />
        <el-option label="博士" value="博士" />
      </el-select>

      <el-select
        v-model="currentUser.role"
        placeholder="角色"
        class="dialog-input"
      >
        <el-option label="用户" value="用户" />
        <el-option label="管理员" value="管理员" />
      </el-select>

      <el-select
        v-model="currentUser.status"
        placeholder="状态"
        class="dialog-input"
      >
        <el-option label="在线" value="在线" />
        <el-option label="不在线" value="不在线" />
      </el-select>

      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const keyword = ref('')
const roleFilter = ref('全部')
const editVisible = ref(false)
const currentUser = ref({})

const users = ref([])

const pageSize = 5
const currentPage = ref(1)
const gotoPageInput = ref('')

const defaultUsers = [
  {
    id: 1,
    username: '12345',
    level: '本科',
    role: '用户',
    status: '在线',
    password: '12345',
    createTime: '2026-07-01 09:00:00'
  },
  {
    id: 2,
    username: 'admin',
    level: '硕士',
    role: '管理员',
    status: '在线',
    password: 'admin123',
    createTime: '2026-07-01 09:10:00'
  },
  {
    id: 3,
    username: 'student01',
    level: '博士',
    role: '用户',
    status: '不在线',
    password: '123456',
    createTime: '2026-07-01 09:20:00'
  }
]

onMounted(() => {
  fetchUsers()
})

const fetchUsers = async () => {
  /*
    后期真实数据库接口预留：

    const res = await fetch('/api/admin/users')
    const data = await res.json()
    users.value = data

    后端返回数据建议格式：
    [
      {
        id: 1,
        username: '12345',
        level: '本科',
        role: '用户',
        status: '在线',
        password: '12345',
        createTime: '2026-07-01 09:00:00'
      }
    ]
  */

  const saved = localStorage.getItem('adminUsers')
  users.value = saved ? JSON.parse(saved) : defaultUsers

  users.value = users.value.map(item => ({
    ...item,
    createTime: item.createTime || String(item.id)
  }))

  saveUsers()
}

const saveUsers = () => {
  /*
    后期真实数据库接口预留：

    查询用户：
    GET /api/admin/users

    修改用户：
    PUT /api/admin/users/{id}

    删除用户：
    DELETE /api/admin/users/{id}

    重置密码：
    PUT /api/admin/users/{id}/reset-password

    当前阶段先使用 localStorage 保存，方便前端独立演示。
  */

  localStorage.setItem('adminUsers', JSON.stringify(users.value))
}

const getUserSortValue = (user) => {
  const time = Date.parse(user.createTime)

  if (!Number.isNaN(time)) {
    return time
  }

  return Number(user.id) || 0
}

const orderedUsers = computed(() => {
  return [...users.value].sort((a, b) => {
    const timeA = getUserSortValue(a)
    const timeB = getUserSortValue(b)

    if (timeA !== timeB) {
      return timeA - timeB
    }

    return Number(a.id) - Number(b.id)
  })
})

const filteredUsers = computed(() => {
  return orderedUsers.value.filter(user => {
    const username = user.username || ''

    const matchName = username.includes(keyword.value)

    const matchRole =
      roleFilter.value === '全部' ||
      user.role === roleFilter.value

    return matchName && matchRole
  })
})

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredUsers.value.length / pageSize))
})

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize

  return filteredUsers.value.slice(start, end)
})

watch([keyword, roleFilter], () => {
  currentPage.value = 1
  gotoPageInput.value = ''
})

watch(totalPages, (newTotal) => {
  if (currentPage.value > newTotal) {
    currentPage.value = newTotal
  }
})

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

const goToPage = () => {
  if (gotoPageInput.value === '') {
    return
  }

  const targetPage = Number(gotoPageInput.value)

  if (!Number.isInteger(targetPage)) {
    ElMessage.warning('请输入正确的页码')
    gotoPageInput.value = ''
    return
  }

  if (targetPage < 1 || targetPage > totalPages.value) {
    ElMessage.warning(`页码范围是 1 到 ${totalPages.value}`)
    gotoPageInput.value = ''
    return
  }

  currentPage.value = targetPage
  gotoPageInput.value = ''
}

const editUser = (user) => {
  currentUser.value = { ...user }
  editVisible.value = true
}

const saveEdit = async () => {
  if (!currentUser.value.username) {
    ElMessage.warning('用户名不能为空')
    return
  }

  if (!currentUser.value.level || !currentUser.value.role || !currentUser.value.status) {
    ElMessage.warning('请完善用户信息')
    return
  }

  /*
    后期真实数据库接口预留：

    await fetch(`/api/admin/users/${currentUser.value.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(currentUser.value)
    })
  */

  const index = users.value.findIndex(item => item.id === currentUser.value.id)

  if (index !== -1) {
    users.value[index] = {
      ...currentUser.value,
      createTime: currentUser.value.createTime || users.value[index].createTime
    }

    saveUsers()
    ElMessage.success('修改成功')
  }

  editVisible.value = false
}

const deleteUser = (id) => {
  ElMessageBox.confirm(
    '确定要删除该用户吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    /*
      后期真实数据库接口预留：

      await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE'
      })
    */

    users.value = users.value.filter(item => item.id !== id)
    saveUsers()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

const resetPassword = (user) => {
  ElMessageBox.confirm(
    `确定要将 ${user.username} 的密码重置为 123456 吗？`,
    '重置密码',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    /*
      后期真实数据库接口预留：

      await fetch(`/api/admin/users/${user.id}/reset-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          password: '123456'
        })
      })
    */

    const index = users.value.findIndex(item => item.id === user.id)

    if (index !== -1) {
      users.value[index].password = '123456'
      saveUsers()
      ElMessage.success(`已将 ${user.username} 的密码重置为 123456`)
    }
  }).catch(() => {})
}

const goDashboard = () => {
  router.push('/admin/dashboard')
}
</script>

<style scoped>
.admin-page {
  width: 100%;
  max-width: 100%;
  min-height: 100vh;
  background: #f7faff;
  box-sizing: border-box;
  overflow-x: hidden;
  position: relative;
}

.main-content {
  width: 100%;
  max-width: 100%;
  padding: 30px 40px;
  box-sizing: border-box;
  overflow: hidden;
}

.top-title {
  width: 100%;
  height: 58px;
  line-height: 58px;
  border: 2px solid #409eff;
  border-radius: 8px;
  padding-left: 24px;
  color: #333;
  font-size: 24px;
  margin-bottom: 28px;
  box-sizing: border-box;
}

.back-home {
  border: none;
  background: transparent;
  color: #333;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
}

.back-home:hover {
  color: #409eff;
}

.divider {
  margin: 0 12px;
  color: #333;
}

.current-page {
  color: #333;
}

.user-card {
  width: 100%;
  max-width: 100%;
  background: white;
  border-radius: 28px;
  border: 2px solid #409eff;
  padding: 24px;
  box-sizing: border-box;
  overflow: hidden;
}

.search-row {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 28px;
  box-sizing: border-box;
}

.search-input {
  flex: 1 1 300px;
  min-width: 0;
}

.role-select {
  flex: 0 0 220px;
}

.table-wrapper {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid #409eff;
  box-sizing: border-box;
}

.user-table {
  width: 100%;
  min-width: 900px;
  border-collapse: collapse;
}

.user-table th {
  height: 54px;
  background: #eaf3ff;
  color: #222;
  font-size: 17px;
  font-weight: 700;
  border-bottom: 1px solid #409eff;
}

.user-table td {
  height: 58px;
  border-bottom: 1px solid #409eff;
  text-align: center;
  color: #444;
  font-size: 16px;
}

.user-table tbody tr:last-child td {
  border-bottom: none;
}

.online {
  color: #67c23a;
  font-weight: bold;
}

.offline {
  color: #999;
}

.action-cell {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.edit-btn,
.delete-btn,
.reset-btn {
  border: none;
  border-radius: 6px;
  color: white;
  height: 34px;
  cursor: pointer;
  font-size: 15px;
}

.edit-btn {
  width: 58px;
  background: #8ecbff;
}

.edit-btn:hover {
  background: #73bfff;
}

.delete-btn {
  width: 58px;
  background: #409eff;
}

.delete-btn:hover {
  background: #1f8df5;
}

.reset-btn {
  width: 92px;
  background: #1f6fd6;
}

.reset-btn:hover {
  background: #1557ad;
}

.empty-row {
  height: 90px;
  color: #999;
}

.page-row {
  margin-top: 24px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  color: #333;
  font-size: 18px;
}

.page-text {
  cursor: help;
}

.page-btn {
  width: 28px;
  height: 28px;
  border: 1px solid #409eff;
  background: white;
  color: #409eff;
  border-radius: 4px;
  cursor: pointer;
}

.page-btn:disabled {
  border-color: #b8d9ff;
  color: #b8d9ff;
  cursor: not-allowed;
}

.page-number {
  min-width: 56px;
  text-align: center;
}

.goto-text {
  margin-left: 8px;
}

.page-input {
  width: 42px;
  height: 28px;
  border: 1px solid #409eff;
  border-radius: 4px;
  outline: none;
  text-align: center;
  color: #333;
  box-sizing: border-box;
}

.total-text {
  margin-left: 10px;
  color: #666;
  font-size: 15px;
}

.dialog-input {
  width: 100%;
  margin-bottom: 18px;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper) {
  box-shadow: 0 0 0 1px #409eff inset !important;
}

:deep(.el-input__wrapper.is-focus),
:deep(.el-select__wrapper.is-focused) {
  box-shadow: 0 0 0 1px #409eff inset !important;
}

:deep(.el-dialog) {
  border: 2px solid #409eff;
  border-radius: 12px;
}
</style>