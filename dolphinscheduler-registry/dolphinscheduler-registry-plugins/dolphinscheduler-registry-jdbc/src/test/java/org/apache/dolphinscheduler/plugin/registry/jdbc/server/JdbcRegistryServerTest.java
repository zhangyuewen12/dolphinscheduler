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

package org.apache.dolphinscheduler.plugin.registry.jdbc.server;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.apache.dolphinscheduler.plugin.registry.jdbc.JdbcRegistryProperties;
import org.apache.dolphinscheduler.plugin.registry.jdbc.client.IJdbcRegistryClient;
import org.apache.dolphinscheduler.plugin.registry.jdbc.client.JdbcRegistryClientIdentify;
import org.apache.dolphinscheduler.plugin.registry.jdbc.model.DTO.DataType;
import org.apache.dolphinscheduler.plugin.registry.jdbc.model.DTO.JdbcRegistryClientHeartbeatDTO;
import org.apache.dolphinscheduler.plugin.registry.jdbc.model.DTO.JdbcRegistryDataDTO;
import org.apache.dolphinscheduler.plugin.registry.jdbc.repository.JdbcRegistryClientRepository;
import org.apache.dolphinscheduler.plugin.registry.jdbc.repository.JdbcRegistryDataChangeEventRepository;
import org.apache.dolphinscheduler.plugin.registry.jdbc.repository.JdbcRegistryDataRepository;
import org.apache.dolphinscheduler.plugin.registry.jdbc.repository.JdbcRegistryLockRepository;

import java.lang.reflect.Method;
import java.time.Duration;
import java.util.Collections;
import java.util.Date;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.transaction.support.TransactionTemplate;

class JdbcRegistryServerTest {

    private static final long CLIENT_ID = 1001L;

    @Test
    void refreshClientsHeartbeatShouldRegisterAgainWhenHeartbeatRecordIsMissing() throws Exception {
        JdbcRegistryClientRepository jdbcRegistryClientRepository = mock(JdbcRegistryClientRepository.class);
        JdbcRegistryServer jdbcRegistryServer = newJdbcRegistryServer(jdbcRegistryClientRepository,
                mock(JdbcRegistryDataRepository.class), mock(JdbcRegistryLockRepository.class));
        IJdbcRegistryClient jdbcRegistryClient = mockJdbcRegistryClient(CLIENT_ID);
        jdbcRegistryServer.registerClient(jdbcRegistryClient);

        clearInvocations(jdbcRegistryClientRepository);
        when(jdbcRegistryClientRepository.updateById(any(JdbcRegistryClientHeartbeatDTO.class))).thenReturn(false);

        invokePrivateMethod(jdbcRegistryServer, "refreshClientsHeartbeat");

        ArgumentCaptor<JdbcRegistryClientHeartbeatDTO> heartbeatCaptor =
                ArgumentCaptor.forClass(JdbcRegistryClientHeartbeatDTO.class);
        verify(jdbcRegistryClientRepository).updateById(heartbeatCaptor.capture());
        verify(jdbcRegistryClientRepository).insert(heartbeatCaptor.getValue());
    }

    @Test
    void purgeInvalidJdbcRegistryMetadataShouldKeepLocalAliveClientMetadata() throws Exception {
        JdbcRegistryClientRepository jdbcRegistryClientRepository = mock(JdbcRegistryClientRepository.class);
        JdbcRegistryDataRepository jdbcRegistryDataRepository = mock(JdbcRegistryDataRepository.class);
        JdbcRegistryLockRepository jdbcRegistryLockRepository = mock(JdbcRegistryLockRepository.class);
        JdbcRegistryServer jdbcRegistryServer = newJdbcRegistryServer(jdbcRegistryClientRepository,
                jdbcRegistryDataRepository, jdbcRegistryLockRepository);
        IJdbcRegistryClient jdbcRegistryClient = mockJdbcRegistryClient(CLIENT_ID);
        jdbcRegistryServer.registerClient(jdbcRegistryClient);

        clearInvocations(jdbcRegistryClientRepository, jdbcRegistryDataRepository, jdbcRegistryLockRepository);
        when(jdbcRegistryClientRepository.queryAll()).thenReturn(Collections.emptyList());
        when(jdbcRegistryDataRepository.selectAll()).thenReturn(Collections.singletonList(
                JdbcRegistryDataDTO.builder()
                        .dataKey("/nodes/worker/127.0.0.1:1234")
                        .dataValue("{}")
                        .dataType(DataType.EPHEMERAL.name())
                        .clientId(CLIENT_ID)
                        .createTime(new Date())
                        .lastUpdateTime(new Date())
                        .build()));
        when(jdbcRegistryLockRepository.queryAll()).thenReturn(Collections.emptyList());

        invokePrivateMethod(jdbcRegistryServer, "purgeInvalidJdbcRegistryMetadata");

        verify(jdbcRegistryClientRepository, never()).deleteByIds(any());
        verify(jdbcRegistryDataRepository, never()).deleteByKey(any());
        verify(jdbcRegistryLockRepository, never()).deleteById(any());
    }

    private JdbcRegistryServer newJdbcRegistryServer(JdbcRegistryClientRepository jdbcRegistryClientRepository,
                                                     JdbcRegistryDataRepository jdbcRegistryDataRepository,
                                                     JdbcRegistryLockRepository jdbcRegistryLockRepository) {
        JdbcRegistryProperties jdbcRegistryProperties = new JdbcRegistryProperties();
        jdbcRegistryProperties.setSessionTimeout(Duration.ofSeconds(60));
        return new JdbcRegistryServer(
                jdbcRegistryDataRepository,
                jdbcRegistryLockRepository,
                jdbcRegistryClientRepository,
                mock(JdbcRegistryDataChangeEventRepository.class),
                jdbcRegistryProperties,
                mock(TransactionTemplate.class));
    }

    private IJdbcRegistryClient mockJdbcRegistryClient(long clientId) {
        IJdbcRegistryClient jdbcRegistryClient = mock(IJdbcRegistryClient.class);
        when(jdbcRegistryClient.getJdbcRegistryClientIdentify())
                .thenReturn(new JdbcRegistryClientIdentify(clientId, "127.0.0.1_1234"));
        return jdbcRegistryClient;
    }

    private void invokePrivateMethod(JdbcRegistryServer jdbcRegistryServer, String methodName) throws Exception {
        Method method = JdbcRegistryServer.class.getDeclaredMethod(methodName);
        method.setAccessible(true);
        method.invoke(jdbcRegistryServer);
    }
}
