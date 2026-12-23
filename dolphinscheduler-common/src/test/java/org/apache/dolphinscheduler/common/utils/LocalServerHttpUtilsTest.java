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

package org.apache.dolphinscheduler.common.utils;

import org.apache.dolphinscheduler.common.constants.Constants;

import org.apache.catalina.Context;
import org.apache.catalina.LifecycleException;
import org.apache.catalina.startup.Tomcat;
import org.apache.http.client.config.RequestConfig;
import org.apache.http.client.methods.HttpGet;
import org.apache.http.impl.client.CloseableHttpClient;
import org.apache.http.impl.client.HttpClients;

import java.io.IOException;
import java.nio.file.Path;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.api.io.TempDir;

import com.fasterxml.jackson.databind.node.ObjectNode;

import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class LocalServerHttpUtilsTest {

    private static Tomcat tomcat;
    private static String testUrl;

    @BeforeAll
    static void startServer(@TempDir Path baseDir) throws LifecycleException {
        tomcat = new Tomcat();
        tomcat.setBaseDir(baseDir.toString());
        tomcat.setPort(0);
        tomcat.getConnector().setProperty("address", "127.0.0.1");
        Context context = tomcat.addContext("", baseDir.toString());
        Tomcat.addServlet(context, "testJson", new HttpServlet() {

            @Override
            protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
                response.setContentType("application/json");
                response.getWriter().write("{\"name\":\"Github\"}");
            }
        });
        context.addServletMappingDecoded("/test.json", "testJson");
        tomcat.start();
        testUrl = "http://127.0.0.1:" + tomcat.getConnector().getLocalPort() + "/test.json";
    }

    @AfterAll
    static void stopServer() throws LifecycleException {
        try {
            tomcat.stop();
        } finally {
            tomcat.destroy();
        }
    }

    @Test
    public void testGetTest() throws Exception {
        // success
        String result = null;
        result = HttpUtils.get(testUrl);
        Assertions.assertNotNull(result);
        ObjectNode jsonObject = JSONUtils.parseObject(result);
        Assertions.assertEquals("Github", jsonObject.path("name").asText());
        result = HttpUtils.get(testUrl + "/missing");
        Assertions.assertNull(result);
    }

    @Test
    public void testGetResponseContentString() throws IOException {
        try (CloseableHttpClient httpclient = HttpClients.createDefault()) {
            HttpGet httpget = new HttpGet(testUrl);
            /** set timeout、request time、socket timeout */
            RequestConfig requestConfig = RequestConfig.custom().setConnectTimeout(Constants.HTTP_CONNECT_TIMEOUT)
                    .setConnectionRequestTimeout(Constants.HTTP_CONNECTION_REQUEST_TIMEOUT)
                    .setSocketTimeout(Constants.SOCKET_TIMEOUT).setRedirectsEnabled(true).build();
            httpget.setConfig(requestConfig);

            String responseContent = null;
            responseContent = HttpUtils.getResponseContentString(httpget, httpclient);
            Assertions.assertNotNull(responseContent);

            responseContent = HttpUtils.getResponseContentString(null, httpclient);
            Assertions.assertNull(responseContent);

            responseContent = HttpUtils.getResponseContentString(httpget, null);
            Assertions.assertNull(responseContent);
        }
    }

    @Test
    public void testGetHttpClient() {
        CloseableHttpClient httpClient1 = HttpUtils.getInstance();
        CloseableHttpClient httpClient2 = HttpUtils.getInstance();
        Assertions.assertEquals(httpClient1, httpClient2);
    }

    @Test
    @EnabledIfEnvironmentVariable(named = "DS_TEST_KERBEROS_URL", matches = "https://.+")
    public void testKerberosHttpsGet() {
        Assertions.assertNotNull(KerberosHttpClient.get(System.getenv("DS_TEST_KERBEROS_URL")));
    }

    @Test
    @EnabledIfEnvironmentVariable(named = "DS_TEST_HTTPS_URL", matches = "https://.+")
    public void testHttpsGet() {
        Assertions.assertNotNull(HttpUtils.get(System.getenv("DS_TEST_HTTPS_URL")));
    }

    @Test
    public void testHttpGet() {
        Assertions.assertEquals("{\"name\":\"Github\"}", HttpUtils.get(testUrl));
    }
}
