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
  defineComponent,
  getCurrentInstance,
  onMounted,
  onUnmounted,
  ref,
  toRefs,
  withKeys
} from 'vue'
import styles from './index.module.scss'
import {
  NInput,
  NButton,
  NSwitch,
  NForm,
  NFormItem,
  useMessage,
  NSpace,
  NDivider,
  NImage
} from 'naive-ui'
import { useForm } from './use-form'
import { useTranslate } from './use-translate'
import { useLogin } from './use-login'
import { useLocalesStore } from '@/store/locales/locales'
import { useThemeStore } from '@/store/theme/theme'
import cookies from 'js-cookie'
import { ssoLoginUrl } from '@/service/modules/login'
import type {
  OAuth2Provider,
  OidcProvider
} from '@/service/modules/login/types'

const login = defineComponent({
  name: 'login',
  setup() {
    window.$message = useMessage()
    const { state, t, locale } = useForm()
    const { handleChange } = useTranslate(locale)
    const {
      handleLogin,
      github,
      handleGetOAuth2Provider,
      handleGetOidcProviders,
      oauth2Providers,
      oidcProviders,
      gotoOAuth2Page,
      handleRedirect
    } = useLogin(state)
    const localesStore = useLocalesStore()
    const themeStore = useThemeStore()

    if (themeStore.getTheme) {
      themeStore.setDarkTheme()
    }

    const trim = getCurrentInstance()?.appContext.config.globalProperties.trim

    cookies.set('language', localesStore.getLocales, { path: '/' })

    const ready = ref(false)
    const showAdmin = ref(false)
    const redirecting = ref(false)

    const startGithub = () => {
      if (!github.value || redirecting.value) return
      redirecting.value = true
      window.location.assign(github.value.authorizationUri)
    }
    // The browser can restore the login page from its back-forward cache.
    const resetRedirect = () => {
      redirecting.value = false
    }
    const toggleAdmin = () => {
      showAdmin.value = !showAdmin.value
      state.loginForm.userName = showAdmin.value ? 'admin' : ''
      state.loginForm.userPassword = ''
      state.loginFormRef?.restoreValidation()
    }

    onUnmounted(() => window.removeEventListener('pageshow', resetRedirect))
    onMounted(async () => {
      window.addEventListener('pageshow', resetRedirect)
      await handleGetOAuth2Provider()
      if (github.value) {
        await handleRedirect()
        ready.value = true
        return
      }
      ready.value = true
      handleGetOidcProviders()
      const ssoLoginUrlRes = await ssoLoginUrl()
      state.loginForm.ssoLoginUrl = ssoLoginUrlRes
      if (state.loginForm.ssoLoginUrl) {
        const url = new URL(window.location.href)
        const ssoState = url.searchParams.get('state')
        const ssoCode = url.searchParams.get('code')
        if (ssoState && ssoCode) {
          state.loginForm.userName = ssoState
          state.loginForm.userPassword = ssoCode
          handleLogin()
        }
      } else {
        state.loginForm.ssoLoginUrl = ''
      }
      await handleRedirect()
    })
    return {
      t,
      ready,
      github,
      showAdmin,
      toggleAdmin,
      startGithub,
      redirecting,
      handleChange,
      handleLogin,
      ...toRefs(state),
      localesStore,
      trim,
      oauth2Providers,
      oidcProviders,
      gotoOAuth2Page
    }
  },
  render() {
    const { github, showAdmin } = this
    return (
      <div class={styles.container}>
        <div class={styles['language-switch']}>
          <NSwitch
            onUpdateValue={this.handleChange}
            default-value={this.localesStore.getLocales}
            checked-value='en_US'
            unchecked-value='zh_CN'
          >
            {{
              checked: () => 'en_US',
              unchecked: () => 'zh_CN'
            }}
          </NSwitch>
        </div>
        <div class={styles['login-model']}>
          <div class={styles.logo}>
            <div class={styles['logo-img']} />
          </div>
          <div
            class={styles['form-model']}
            v-show={
              this.ready &&
              this.loginForm.ssoLoginUrl.length === 0 &&
              (!github || showAdmin)
            }
          >
            <NForm rules={this.rules} ref='loginFormRef'>
              <NFormItem
                label={this.t('login.userName')}
                label-style={{ color: 'black' }}
                path='userName'
              >
                <NInput
                  allowInput={this.trim}
                  readonly={!!github}
                  class='input-user-name'
                  type='text'
                  size='large'
                  v-model={[this.loginForm.userName, 'value']}
                  placeholder={this.t('login.userName_tips')}
                  autofocus
                  onKeydown={withKeys(this.handleLogin, ['enter'])}
                />
              </NFormItem>
              <NFormItem
                label={this.t('login.userPassword')}
                label-style={{ color: 'black' }}
                path='userPassword'
              >
                <NInput
                  allowInput={this.trim}
                  class='input-password'
                  type='password'
                  size='large'
                  v-model={[this.loginForm.userPassword, 'value']}
                  placeholder={this.t('login.userPassword_tips')}
                  onKeydown={withKeys(this.handleLogin, ['enter'])}
                />
              </NFormItem>
            </NForm>
            <NButton
              class='btn-login'
              round
              type='info'
              disabled={
                !this.loginForm.userName || !this.loginForm.userPassword
              }
              style={{ width: '100%' }}
              onClick={this.handleLogin}
            >
              {this.t(showAdmin ? 'login.adminLogin' : 'login.login')}
            </NButton>
            {showAdmin && (
              <NButton
                block
                text
                style={{ marginTop: '16px' }}
                onClick={this.toggleAdmin}
              >
                {this.t('login.backToLogin')}
              </NButton>
            )}
          </div>
          <div
            class={styles['form-model']}
            v-show={this.loginForm.ssoLoginUrl.length !== 0}
          >
            <a href={this.loginForm.ssoLoginUrl} style='text-decoration:none'>
              <NButton
                class='btn-login-sso'
                round
                type='info'
                style={{ width: '100%', marginTop: '30px' }}
                onClick={this.handleLogin}
              >
                {this.t('login.ssoLogin')}
              </NButton>
            </a>
          </div>
          {github && this.ready && !showAdmin && (
            <div class={styles['form-model']}>
              <NButton
                block
                type='primary'
                loading={this.redirecting}
                onClick={this.startGithub}
              >
                {this.t('login.githubLogin')}
              </NButton>
              <NButton
                block
                style={{ marginTop: '16px' }}
                disabled={this.redirecting}
                onClick={this.toggleAdmin}
              >
                {this.t('login.adminLogin')}
              </NButton>
            </div>
          )}
          {!github &&
            (this.oauth2Providers.length > 0 ||
              this.oidcProviders.length > 0) && (
              <NDivider>{this.t('login.loginWithOAuth2')}</NDivider>
            )}

          <NSpace class={styles['oauth2-provider']} justify='center'>
            {this.oauth2Providers?.map((e: OAuth2Provider) => {
              if (e.adminPassword) return null
              return e.iconUri ? (
                <div onClick={() => this.gotoOAuth2Page(e)}>
                  <NImage preview-disabled width='30' src={e.iconUri}></NImage>{' '}
                </div>
              ) : (
                <NButton onClick={() => this.gotoOAuth2Page(e)}>
                  {e.provider}
                </NButton>
              )
            })}
            {this.oidcProviders?.map((e: OidcProvider) => {
              const authUrl = `/dolphinscheduler/oauth2/authorization/${e.id}`
              return (
                <a href={authUrl} class={styles['oidc-provider-link']}>
                  <NButton block class={styles['oidc-provider-btn']}>
                    <div class={styles['oidc-btn-content']}>
                      {e.iconUri && (
                        <img src={e.iconUri} class={styles['oidc-btn-icon']} />
                      )}
                      <span>{e.displayName}</span>
                    </div>
                  </NButton>
                </a>
              )
            })}
          </NSpace>
        </div>
      </div>
    )
  }
})

export default login
