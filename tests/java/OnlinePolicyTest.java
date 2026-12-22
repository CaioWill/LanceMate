/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

final class OnlinePolicyTest {
    public static void main(String[] args) {
        String key="sb_publishable_test_only_0000000000000",jwt="first.second.third";
        OnlinePolicy config=new OnlinePolicy("https://testlance.supabase.co/",key,false,false);
        require(config.origin.equals("https://testlance.supabase.co"));
        for (String origin : new String[]{"http://testlance.supabase.co","https://testlance.supabase.co:443",
            "https://testlance.supabase.co.evil.example","https://key@testlance.supabase.co",
            "https://testlance.supabase.co/path","https://testlance.supabase.co/?query"}) {
            try {
                new OnlinePolicy(origin,key,true,true);
                throw new AssertionError("Origem indevida aceita: "+origin);
            } catch (IllegalArgumentException expected) {}
        }
        require(config.permits(OnlinePolicy.LOGIN,""));
        require(!config.permits(OnlinePolicy.LOGIN,jwt));
        require(config.permits(OnlinePolicy.REFRESH,""));
        require(!config.permits(OnlinePolicy.REFRESH,jwt));
        require(!config.permits(OnlinePolicy.REFRESH+"&extra=1",""));
        require(!config.permits(OnlinePolicy.SIGNUP,""));
        require(config.permits(OnlinePolicy.LOGOUT,jwt));
        require(!config.permits(OnlinePolicy.LOGOUT,""));
        require(!config.permits("/auth/v1/logout?scope=global",jwt));
        require(new OnlinePolicy(config.origin,key,true,false).permits(OnlinePolicy.SIGNUP,""));
        require(OnlinePolicy.contentSecurityPolicy(config).equals(OnlinePolicy.contentSecurityPolicy(null)));
        require(OnlinePolicy.contentSecurityPolicy(new OnlinePolicy(config.origin,key,false,true))
                .equals("connect-src https://appassets.androidplatform.net wss://testlance.supabase.co/realtime/v1/websocket"
                        + "; frame-src 'none'; object-src 'none'; base-uri 'none'"));
        require(config.permits(OnlinePolicy.SYNC,jwt));
        require(config.permits(OnlinePolicy.COMMUNITY,jwt));
        String admin="/rest/v1/rpc/lance_admin_";
        String factor="/auth/v1/factors/10000000-0000-4000-8000-000000000001";
        for (String path : new String[]{admin+"entry",admin+"access",admin+"reports",admin+"report_history",
            admin+"audit",admin+"contributions",admin+"review_report",admin+"review_contribution",
            factor+"/challenge",factor+"/verify"}) {
            require(config.permits(path,jwt) && !config.permits(path,"") && !config.permits(path+"?extra=1",jwt));
            require(OnlinePolicy.method(path).equals("POST"));
        }
        require(!config.permits(admin+"set_member",jwt));
        require(!config.permits(factor+"/../../admin/users",jwt));
        require(!config.permits(OnlinePolicy.COMMUNITY,""));
        require(!config.permits(OnlinePolicy.COMMUNITY+"&sync=1",jwt));
        require(config.permits(OnlinePolicy.ROOMS,jwt));
        require(!config.permits(OnlinePolicy.ROOMS,"first.\r\nAuthorization:bad.third"));
        require(!config.permits(OnlinePolicy.ROOMS,""));
        require(!config.permits("//foreign.example/functions/v1/rooms",jwt));
        require(!config.permits(OnlinePolicy.ROOMS+"?sync=1&extra=1",jwt));
        require(OnlinePolicy.requestLimit(OnlinePolicy.ROOMS)==3000);
        require(OnlinePolicy.requestLimit(OnlinePolicy.COMMUNITY)==14*1024);
        require(OnlinePolicy.responseLimit(OnlinePolicy.COMMUNITY)==512*1024);
        require(OnlinePolicy.requestLimit(OnlinePolicy.SYNC)>512*1024);
        require(OnlinePolicy.responseLimit(OnlinePolicy.SYNC)>512*1024);
        checkGoogle(config.origin,key,jwt);
        OnlinePolicy recovery=new OnlinePolicy(config.origin,key,false,false,false,true);
        require(!config.permits(OnlinePolicy.RECOVER,""));
        require(!config.permits(OnlinePolicy.CHANGE_PASSWORD,jwt));
        require(recovery.permits(OnlinePolicy.RECOVER,""));
        require(recovery.permits(OnlinePolicy.VERIFY_RECOVERY,""));
        require(!recovery.permits(OnlinePolicy.VERIFY_RECOVERY,jwt));
        require(!recovery.permits(OnlinePolicy.RECOVER+"?redirect_to=https://other.example",""));
        require(recovery.permits(OnlinePolicy.CHANGE_PASSWORD,jwt));
        require(!recovery.permits(OnlinePolicy.CHANGE_PASSWORD,""));
        require(OnlinePolicy.method(OnlinePolicy.CHANGE_PASSWORD).equals("PUT"));
        require(OnlinePolicy.method(OnlinePolicy.VERIFY_RECOVERY).equals("POST"));
        System.out.println("Transporte Android: origem fixa, rotas, credenciais e limites verificados.");
    }
    private static void checkGoogle(String origin,String key,String jwt) {
        String flow="12345678901234567890123456789012";
        String code="synthetic-code-123456";
        OnlinePolicy disabled=new OnlinePolicy(origin,key,false,false);
        OnlinePolicy enabled=new OnlinePolicy(origin,key,false,false,true);
        OnlinePolicy openSignup=new OnlinePolicy(origin,key,true,false,true);
        String redirect="io.github.caiowill.lancemate%3A%2F%2Fauth%2Fgoogle%3Fflow%3D"+flow;
        String query="?provider=google&redirect_to="+redirect+"&code_challenge_method=s256"
                +"&code_challenge=abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG";
        String link="/auth/v1/user/identities/authorize"+query+"&skip_http_redirect=true";
        require(!disabled.permits(GoogleOAuthPolicy.EXCHANGE,""));
        require(!openSignup.permits(GoogleOAuthPolicy.SETTINGS,""));
        require(enabled.permits(GoogleOAuthPolicy.EXCHANGE,""));
        require(!enabled.permits(GoogleOAuthPolicy.EXCHANGE,jwt));
        require(enabled.permits(GoogleOAuthPolicy.SETTINGS,""));
        require(enabled.permits(link,jwt));
        require(!enabled.permits(link,""));
        require(!enabled.permits(link+"&provider=google",jwt));
        require(!enabled.permits(link.replace("%2Fauth%2F","%2Fother%2F"),jwt));
        require(OnlinePolicy.readOnly(link));
        require(!OnlinePolicy.readOnly(GoogleOAuthPolicy.EXCHANGE));
        require(GoogleOAuthPolicy.canOpen(origin+"/auth/v1/authorize"+query,origin,flow));
        String google="https://accounts.google.com/o/oauth2/v2/auth?response_type=code&redirect_uri="+origin+"%2Fauth%2Fv1%2Fcallback";
        require(GoogleOAuthPolicy.canOpen(google,origin,flow));
        require(!GoogleOAuthPolicy.canOpen(google.replace(origin,"https://other.example"),origin,flow));
        require(!GoogleOAuthPolicy.canOpen("https://accounts.google.com/other",origin,flow));
        require(!GoogleOAuthPolicy.canOpen("https://another.supabase.co/auth/v1/authorize"+query,origin,flow));
        String callback=GoogleOAuthPolicy.CALLBACK+"?flow="+flow+"&code="+code;
        require(code.equals(GoogleOAuthPolicy.returnedCode(callback,flow)));
        require(GoogleOAuthPolicy.returnedCode(callback,flow.replace('1','a'))==null);
        require(GoogleOAuthPolicy.returnedCode(callback+"&code="+code,flow)==null);
        require(GoogleOAuthPolicy.returnedCode(callback+"#access_token=ignored",flow)==null);
        require(GoogleOAuthPolicy.returnedCode(callback.replace("/google","/other"),flow)==null);
    }
    private static void require(boolean value) { if (!value) throw new AssertionError("Política online incorreta."); }
}
