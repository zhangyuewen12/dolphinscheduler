/*
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *    http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import {
  createRouter,
  createWebHistory,
  NavigationGuardNext,
  RouteLocationNormalized
} from 'vue-router'
import { isAxiosError } from 'axios'
import routes from './routes'
import { useRouteStore } from '@/store/route/route'
import { useUserStore } from '@/store/user/user'
import type { UserInfoRes } from '@/service/modules/users/types'

// NProgress
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

const router = createRouter({
  history: createWebHistory(
    import.meta.env.MODE === 'production' ? '/dolphinscheduler/ui/' : '/'
  ),
  routes
})

// Only the navigation started by finishLogin may reuse its fresh user lookup.
let loginTarget: { path: string; user: object } | undefined

export async function replaceAfterLogin(path: string) {
  loginTarget = { path, user: useUserStore().getUserInfo }
  try {
    await router.replace(path)
  } finally {
    loginTarget = undefined
  }
}

interface metaData {
  title?: string
  activeMenu?: string
  showSide?: boolean
  auth?: Array<string>
}

/**
 * Routing to intercept
 */
router.beforeEach(
  async (
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    next: NavigationGuardNext
  ) => {
    NProgress.start()
    const userStore = useUserStore()
    const justLoggedIn =
      from.name === 'login' &&
      to.fullPath === loginTarget?.path &&
      userStore.getUserInfo === loginTarget.user
    loginTarget = undefined
    if (!justLoggedIn && to.name !== 'login' && to.fullPath !== from.fullPath) {
      // Load the API after Pinia is installed. The HTTP interceptor redirects expired sessions.
      const { getUserInfo } = await import('@/service/modules/users')
      try {
        userStore.setUserInfo(await getUserInfo())
      } catch (error) {
        const status = isAxiosError(error) ? error.response?.status : undefined
        if (status === 401 && to.matched.length) {
          useRouteStore().setLastRoute(to.fullPath)
        }
        NProgress.done()
        if (status === 401 || status === 504) return next(false)
        return next({ name: 'login', query: { error: 'session_check_failed' } })
      }
    }
    const metaData: metaData = to.meta
    if (
      metaData.auth?.includes('ADMIN_USER') &&
      (userStore.getUserInfo as UserInfoRes).userType !== 'ADMIN_USER' &&
      metaData.activeMenu === 'security'
    ) {
      to.fullPath = '/security/token-manage'
      next({ name: 'token-manage' })
    } else {
      next()
    }

    NProgress.done()
  }
)

router.afterEach(() => {
  NProgress.done()
})

export default router
