export default {
    ADD_ACOUNTVUEX(state, countVuex) {
        state.countVuex = countVuex
    },
    SET_LOGIN_STATE(state, isLogining) {
        state.isLogining = isLogining
    },
    SET_ADMIN_STATE(state, isAdmin) {
        state.isAdmin = isAdmin
    },
    SET_USER_INFO(state, user) {
        state.user = user
    }
}