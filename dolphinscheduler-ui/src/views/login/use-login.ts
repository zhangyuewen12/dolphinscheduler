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

import { useRouter, useRoute } from 'vue-router'
import { replaceAfterLogin } from '@/router'
import { useI18n } from 'vue-i18n'
import {
  clearCookie,
  getOauth2Provider,
  getOidcProviders,
  login
} from '@/service/modules/login'
import { getUserInfo } from '@/service/modules/users'
import { useUserStore } from '@/store/user/user'
import type { Router } from 'vue-router'
import type {
  LoginRes,
  OAuth2Provider,
  OidcProvider
} from '@/service/modules/login/types'
import type { UserInfoRes } from '@/service/modules/users/types'
import { useRouteStore } from '@/store/route/route'
import { useTimezoneStore } from '@/store/timezone/timezone'
import cookies from 'js-cookie'
import { queryBaseDir } from '@/service/modules/resources'
import { computed, ref } from 'vue'

export function useLogin(state: any) {
  const { t } = useI18n()
  const router: Router = useRouter()
  const userStore = useUserStore()
  const routeStore = useRouteStore()
  const timezoneStore = useTimezoneStore()
  const route = useRoute()
  const finishLogin = async () => {
    const user: UserInfoRes = await getUserInfo()
    userStore.setUserInfo(user)
    timezoneStore.setTimezone(user.timeZone || 'UTC')
    userStore.setBaseResDir(await queryBaseDir({ type: 'FILE' }))
    const path = routeStore.lastRoute
    const target =
      path?.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
        ? router.resolve(path)
        : null
    await replaceAfterLogin(
      target?.name && target.name !== 'login' ? target.fullPath : '/home'
    )
  }

  const handleLogin = () => {
    state.loginFormRef.validate(async (valid: any) => {
      if (!valid) {
        // The response interceptor displays the server's validation message.
        const loginRes: LoginRes = await login({ ...state.loginForm }).catch(
          () => null
        )
        if (!loginRes) return
        await userStore.setSessionId(loginRes.sessionId)
        await userStore.setSecurityConfigType(loginRes.securityConfigType)
        cookies.set('sessionId', loginRes.sessionId, { path: '/' })

        await finishLogin()
      }
    })
  }

  const handleGetOAuth2Provider = async () => {
    oauth2Providers.value = await getOauth2Provider()
  }

  const handleGetOidcProviders = () => {
    getOidcProviders().then((res: Array<OidcProvider> | []) => {
      oidcProviders.value = res
    })
  }

  const oauth2Providers = ref<Array<OAuth2Provider> | []>([])
  const oidcProviders = ref<Array<OidcProvider> | []>([])

  const github = computed(() =>
    oauth2Providers.value.find((provider) => provider.adminPassword)
  )

  const gotoOAuth2Page = async (oauth2Provider: OAuth2Provider) => {
    await clearCookie()
    window.location.href =
      `${oauth2Provider.authorizationUri}?client_id=${oauth2Provider.clientId}` +
      `&response_type=code&redirect_uri=${oauth2Provider.redirectUri}?provider=${oauth2Provider.provider}`
  }

  const handleRedirect = async () => {
    const { authType, sessionId, error } = route.query
    if (github.value) {
      if (error) {
        window.$message.error(
          error === 'access_denied'
            ? t('login.githubDenied')
            : t('login.githubSessionFailed')
        )
        return
      }
      if (authType !== 'github') return
      userStore.$reset()
      cookies.remove('sessionId', { path: '/' })
      try {
        await finishLogin()
      } catch {
        window.$message.error(t('login.githubSessionFailed'))
      }
      return
    }
    if (authType !== 'oauth2' && authType !== 'oidc') return
    if (error) {
      window.$message.error(String(error))
    } else if (sessionId) {
      cookies.set('sessionId', String(sessionId), { path: '/' })
      const user: UserInfoRes = await getUserInfo()
      userStore.setUserInfo(user)
      timezoneStore.setTimezone(user.timeZone || 'UTC')
      router.push('/home')
    }
  }

  return {
    github,
    handleLogin,
    handleGetOAuth2Provider,
    handleGetOidcProviders,
    gotoOAuth2Page,
    oauth2Providers,
    oidcProviders,
    handleRedirect
  }
}
