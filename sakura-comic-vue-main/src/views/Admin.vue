<template>
  <div class="admin-container" style="padding: 20px;">
    <h2>后台管理系统</h2>
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="用户管理" name="users">
        <el-table :data="users" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="username" label="用户名" width="180" />
          <el-table-column prop="is_superuser" label="管理员" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.is_superuser ? 'success' : 'info'">{{ scope.row.is_superuser ? '是' : '否' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button size="small" type="danger" @click="handleDeleteUser(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="视频管理" name="videos">
        <div style="margin-bottom: 10px;">
             <!-- 简单的搜索或添加按钮 -->
             <el-button type="primary" @click="dialogVisible = true">添加视频</el-button>
        </div>
        <el-table :data="videos" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="vod_name" label="名称" width="180" />
          <el-table-column prop="type_name" label="类型" width="100" />
          <el-table-column label="操作">
            <template #default="scope">
              <el-button size="small" @click="handleEditVideo(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="handleDeleteVideo(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页 -->
        <el-pagination
            layout="prev, pager, next"
            :total="1000" 
            @current-change="handleVideoPageChange"
        />
      </el-tab-pane>

      <el-tab-pane label="评论管理" name="comments">
        <el-table :data="comments" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="content" label="内容" />
          <el-table-column prop="created_at" label="时间" width="180" />
          <el-table-column label="操作">
            <template #default="scope">
              <el-button size="small" type="danger" @click="handleDeleteComment(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <!-- 添加/编辑视频对话框 -->
    <el-dialog
        v-model="dialogVisible"
        title="视频信息"
        width="50%"
    >
        <el-form :model="videoForm" label-width="120px">
            <el-form-item label="名称">
                <el-input v-model="videoForm.vod_name" />
            </el-form-item>
            <el-form-item label="图片URL">
                <el-input v-model="videoForm.vod_pic" />
            </el-form-item>
            <el-form-item label="类型">
                <el-input v-model="videoForm.type_name" placeholder="如: 电影, 动漫" />
            </el-form-item>
             <el-form-item label="播放地址(JSON)">
                <el-input v-model="videoForm.vod_play_url" type="textarea" placeholder='{"第一集": "http://..."}' />
            </el-form-item>
        </el-form>
        <template #footer>
        <span class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveVideo">
            保存
            </el-button>
        </span>
        </template>
    </el-dialog>
  </div>
</template>

<script>
import axios from '../request/index'
import { ElMessage, ElMessageBox } from 'element-plus'

export default {
  name: 'Admin',
  data() {
    return {
      activeName: 'users',
      users: [],
      videos: [],
      comments: [],
      videoPage: 1,
      dialogVisible: false,
      videoForm: {
          vod_name: '',
          vod_pic: '',
          type_name: '',
          vod_play_url: ''
      },
      isEdit: false,
      currentVideoId: null
    }
  },
  created() {
      this.fetchUsers()
  },
  methods: {
    handleClick(tab) {
      if (tab.props.name === 'users') {
          this.fetchUsers()
      } else if (tab.props.name === 'videos') {
          this.fetchVideos()
      } else if (tab.props.name === 'comments') {
          this.fetchComments()
      }
    },
    // Users
    fetchUsers() {
        axios.get('/admin/users').then(res => {
            this.users = res.data
        })
    },
    handleDeleteUser(row) {
        ElMessageBox.confirm('确定删除该用户吗?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        }).then(() => {
            axios.delete(`/admin/users/${row.id}`).then(res => {
                if(res.code === 200) {
                    ElMessage.success('删除成功')
                    this.fetchUsers()
                }
            })
        })
    },
    // Videos
    fetchVideos() {
        axios.get('/vod_list', { params: { page: this.videoPage, limit: 20 } }).then(res => {
            if(res.code === 200) {
                this.videos = res.data
            }
        })
    },
    handleVideoPageChange(page) {
        this.videoPage = page
        this.fetchVideos()
    },
    handleDeleteVideo(row) {
         ElMessageBox.confirm('确定删除该视频吗?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
        }).then(() => {
            // 注意：后端删除接口是 /videos/{id}
            // 但我们前端列表里有的是 vod_id (string) 和 id (int)
            // 后端 delete_video_endpoint 接收 video_id (int)
            axios.delete(`/videos/${row.id}`).then(res => {
                 ElMessage.success('删除成功')
                 this.fetchVideos()
            })
        })
    },
    handleEditVideo(row) {
        this.isEdit = true
        this.currentVideoId = row.id
        this.videoForm = {
            vod_name: row.vod_name,
            vod_pic: row.vod_pic,
            type_name: row.type_name,
            // vod_play_url 在表格里可能是对象，需要转字符串显示
            vod_play_url: JSON.stringify(row.vod_play_url)
        }
        this.dialogVisible = true
    },
    saveVideo() {
        // 简单的保存逻辑
        let data = { ...this.videoForm }
        try {
            data.vod_play_url = JSON.parse(data.vod_play_url)
        } catch(e) {
            ElMessage.error('播放地址必须是合法的 JSON 格式')
            return
        }

        if (this.isEdit) {
            axios.put(`/videos/${this.currentVideoId}`, data).then(res => {
                ElMessage.success('更新成功')
                this.dialogVisible = false
                this.fetchVideos()
            })
        } else {
            axios.post('/videos/', data).then(res => {
                ElMessage.success('创建成功')
                this.dialogVisible = false
                this.fetchVideos()
            })
        }
    },
    // Comments
    fetchComments() {
        axios.get('/comments/').then(res => {
            this.comments = res.data
        })
    },
    handleDeleteComment(row) {
        axios.delete(`/comments/${row.id}`).then(res => {
             if(res.code === 200) {
                ElMessage.success('删除成功')
                this.fetchComments()
             }
        })
    }
  }
}
</script>
