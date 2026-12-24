/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

import java.net.URI;
import java.net.URISyntaxException;
import java.net.URLDecoder;
import java.io.UnsupportedEncodingException;
import java.util.HashMap;
import java.util.Map;

final class GoogleOAuthPolicy {
    static final String CALLBACK = "io.github.caiowill.lancemate://auth/google";
    static final String SETTINGS = "/auth/v1/settings";
    static final String EXCHANGE = "/auth/v1/token?grant_type=pkce";
    private static final String LINK = "/auth/v1/user/identities/authorize";

    static boolean validFlow(String flow) {
        return flow != null && flow.matches("[A-Za-z0-9_-]{32}");
    }

    private static URI uri(String value) {
        if (value == null || value.length() > 4096) return null;
        try {
            URI result = new URI(value);
            return result.getRawUserInfo() == null && result.getPort() == -1 && result.getRawFragment() == null ? result : null;
        } catch (URISyntaxException invalid) {
            return null;
        }
    }

    private static Map<String,String> query(URI uri) {
        if (uri.getRawQuery() == null) return null;
        Map<String,String> fields = new HashMap<>();
        try {
            for (String entry : uri.getRawQuery().split("&",-1)) {
                String[] pair = entry.split("=",2);
                if (pair.length != 2 || !pair[0].matches("[a-z_]+") || fields.containsKey(pair[0])) return null;
                fields.put(pair[0],URLDecoder.decode(pair[1],"UTF-8"));
            }
        } catch (IllegalArgumentException | UnsupportedEncodingException invalid) {
            return null;
        }
        return fields;
    }

    private static String authorizationFlow(Map<String,String> fields, boolean link) {
        if (fields == null || fields.size() != (link ? 5 : 4)
                || !"google".equals(fields.get("provider"))
                || !"s256".equals(fields.get("code_challenge_method"))
                || !fields.getOrDefault("code_challenge","").matches("[A-Za-z0-9_-]{43}")
                || link && !"true".equals(fields.get("skip_http_redirect"))) return null;
        String redirect = fields.getOrDefault("redirect_to","");
        String prefix = CALLBACK + "?flow=";
        if (!redirect.startsWith(prefix)) return null;
        String flow = redirect.substring(prefix.length());
        return validFlow(flow) ? flow : null;
    }

    static boolean isLink(String path) {
        URI request = uri(path);
        return request != null && request.getScheme() == null && request.getRawAuthority() == null
                && LINK.equals(request.getRawPath()) && authorizationFlow(query(request),true) != null;
    }

    static boolean canOpen(String address,String project,String flow) {
        URI request = uri(address);
        if (request == null || !"https".equals(request.getScheme()) || !validFlow(flow)) return false;
        if ("accounts.google.com".equals(request.getRawAuthority())) {
            if (!"/o/oauth2/v2/auth".equals(request.getRawPath()) && !"/o/oauth2/auth".equals(request.getRawPath())) return false;
            Map<String,String> fields=query(request);
            return fields!=null && (project+"/auth/v1/callback").equals(fields.get("redirect_uri"))
                    && "code".equals(fields.get("response_type"));
        }
        return (project.equals("https://" + request.getRawAuthority()))
                && "/auth/v1/authorize".equals(request.getRawPath())
                && flow.equals(authorizationFlow(query(request),false));
    }

    static String returnedCode(String address,String flow) {
        URI result = uri(address);
        if (result == null || !"io.github.caiowill.lancemate".equals(result.getScheme())
                || !"auth".equals(result.getRawAuthority()) || !"/google".equals(result.getRawPath())
                || !validFlow(flow)) return null;
        Map<String,String> fields = query(result);
        if (fields == null || fields.size() != 2 || !flow.equals(fields.get("flow"))) return null;
        String code = fields.getOrDefault("code","");
        return code.matches("[A-Za-z0-9_-]{16,256}") ? code : null;
    }

    /** Why the server refused, in one of four words, or null when this is not the answer to the open request. */
    static String refusal(String address,String flow) {
        int fragment = address == null ? -1 : address.indexOf('#');
        URI result = uri(fragment < 0 ? address : address.substring(0,fragment));
        if (result == null || !"io.github.caiowill.lancemate".equals(result.getScheme())
                || !"auth".equals(result.getRawAuthority()) || !"/google".equals(result.getRawPath())
                || !validFlow(flow)) return null;
        Map<String,String> fields = query(result);
        if (fields == null || !flow.equals(fields.get("flow")) || fields.containsKey("code")
                || !fields.containsKey("error")) return null;
        String said = fields.getOrDefault("error_description","");
        if (said.contains("lance_account_exists")) return "exists";
        if (said.contains("lance_signup_busy")) return "busy";
        if (said.contains("lance_signup_")) return "closed";
        return "access_denied".equals(fields.get("error")) ? "cancelled" : "failed";
    }
}
