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

package org.apache.dolphinscheduler.api.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.apache.dolphinscheduler.api.enums.Status;
import org.apache.dolphinscheduler.api.service.LoggerService;
import org.apache.dolphinscheduler.api.utils.Result;
import org.apache.dolphinscheduler.dao.entity.User;

import java.nio.charset.StandardCharsets;

import org.junit.jupiter.api.Test;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

public class LoggerControllerTest extends AbstractControllerTest {

    @MockitoBean
    private LoggerService loggerService;

    @Test
    public void testQueryLog() throws Exception {
        when(loggerService.queryLog(any(User.class), eq(1501), eq(0), eq(1000))).thenReturn(Result.success());

        mockMvc.perform(get("/log/detail")
                .header(SESSION_ID, sessionId)
                .param("taskInstanceId", "1501")
                .param("skipLineNum", "0")
                .param("limit", "1000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(Status.SUCCESS.getCode()));
    }

    @Test
    public void testDownloadTaskLog() throws Exception {
        byte[] logBytes = "task log".getBytes(StandardCharsets.UTF_8);
        when(loggerService.getLogBytes(any(User.class), eq(1501))).thenReturn(logBytes);

        mockMvc.perform(get("/log/download-log")
                .header(SESSION_ID, sessionId)
                .param("taskInstanceId", "1501"))
                .andExpect(status().isOk())
                .andExpect(content().bytes(logBytes));
    }
}
