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
                        + "; frame-src https://appassets.androidplatform.net; object-src 'none'; base-uri 'none'; script-src-attr 'none'"));
        require(config.permits(OnlinePolicy.SYNC,jwt));
        require(config.permits(OnlinePolicy.COMMUNITY,jwt));
        String admin="/rest/v1/rpc/lance_admin_";
        String factor="/auth/v1/factors/10000000-0000-4000-8000-000000000001";
        for (String path : new String[]{admin+"entry",admin+"access",admin+"reports",admin+"report_history",
            admin+"audit",admin+"contributions",admin+"review_report",admin+"review_contribution",
            admin+"invited",OnlinePolicy.FACTORS,factor+"/challenge",factor+"/verify"}) {
            require(config.permits(path,jwt) && !config.permits(path,"") && !config.permits(path+"?extra=1",jwt));
            require(OnlinePolicy.method(path).equals("POST"));
        }
        for (String path : new String[]{"staff","set_member","signups","signups_set","support","support_save","support_gift","support_dollar","support_rate","support_month","sponsors","sponsor_give","sponsor_refuse","sponsor_renew","sponsor_end","sponsor_open","support_undo","pending","names","find","report_queue"})
            require(config.permits(admin+path,jwt) && !config.permits(admin+path,"") && !config.permits(admin+path+"?x=1",jwt));
        for (String path : new String[]{"content_reports","decide_content","block_reporter","unblock_reporter","report_blocks","content_waiting","measures","measure","lift","measure_replies","reply_seen","faults","faults_waiting","test_runs","decide_faults"})
            require(config.permits(admin+path,jwt) && !config.permits(admin+path,"") && !config.permits(admin+path+"?x=1",jwt));
        require(config.permits(OnlinePolicy.REPORT,"") && config.permits(OnlinePolicy.REPORT,jwt));
        require(!config.permits(OnlinePolicy.REPORT,null) && !config.permits(OnlinePolicy.REPORT+"?x=1","")
                && !config.permits(OnlinePolicy.REPORT,"a.\r\nb.c") && !config.permits("/rest/v1/content_reports",""));
        require(config.permits(OnlinePolicy.FAULT,"") && config.permits(OnlinePolicy.FAULT,jwt) && !config.permits(OnlinePolicy.FAULT+"?x=1","") && OnlinePolicy.requestLimit(OnlinePolicy.FAULT)==26*1024);
        require(OnlinePolicy.method(OnlinePolicy.REPORT).equals("POST") && OnlinePolicy.requestLimit(OnlinePolicy.REPORT)==14*1024);
        require(config.permits(OnlinePolicy.SUPPORT,"") && !config.permits(OnlinePolicy.SUPPORT,jwt) && !config.permits(OnlinePolicy.SUPPORT,null) && !config.permits(OnlinePolicy.SUPPORT+"?x=1","")
                && OnlinePolicy.method(OnlinePolicy.SUPPORT).equals("POST"));
        for (String inner : new String[]{"_record","_token","_link","_linked","_look","_keep"}) require(!config.permits(OnlinePolicy.SUPPORT+inner,"") && !config.permits(OnlinePolicy.SUPPORT+inner,jwt));
        require(config.permits(OnlinePolicy.SUPPORT_CONNECT,jwt) && !config.permits(OnlinePolicy.SUPPORT_CONNECT,"") && !config.permits(OnlinePolicy.SUPPORT_CONNECT+"/abc",jwt) && !config.permits(admin+"support_connect",jwt));
        require(OnlinePolicy.requestLimit(admin+"support_save")==12*1024);
        for (String path : new String[]{OnlinePolicy.MY_MEASURES,OnlinePolicy.REPLY_MEASURE,OnlinePolicy.SYNC_VERSIONS,OnlinePolicy.WAITING,OnlinePolicy.LOOK,
                OnlinePolicy.COMMUNITY_LIST,OnlinePolicy.COMMUNITY_MINE,OnlinePolicy.COMMUNITY_VOTE,OnlinePolicy.COMMUNITY_SHARE,
                OnlinePolicy.RUDE,admin+"rude",admin+"rude_names"})
            require(config.permits(path,jwt) && !config.permits(path,"") && !config.permits(path+"?x=1",jwt) && OnlinePolicy.method(path).equals("POST"));
        for (String inner : new String[]{"","_ask","_cancel","_show"})
            require(config.permits(OnlinePolicy.SPONSOR+inner,jwt) && !config.permits(OnlinePolicy.SPONSOR+inner,"") && !config.permits(OnlinePolicy.SPONSOR+inner+"?x=1",jwt) && OnlinePolicy.method(OnlinePolicy.SPONSOR+inner).equals("POST"));
        for (String inner : new String[]{"s","_give","_ask/","_"}) require(!config.permits(OnlinePolicy.SPONSOR+inner,jwt));
        require(OnlinePolicy.requestLimit(OnlinePolicy.REPLY_MEASURE)==14*1024 && OnlinePolicy.requestLimit(admin+"measure")==14*1024);
        require(config.permits(OnlinePolicy.NOTICE_CODE,jwt) && !config.permits(OnlinePolicy.NOTICE_CODE,"")
                && config.permits(OnlinePolicy.NOTICE_FORGET,"") && !config.permits(OnlinePolicy.NOTICE_FORGET,jwt)
                && !config.permits(OnlinePolicy.NOTICE_COUNTS,"") && !config.permits(OnlinePolicy.NOTICE_COUNTS,jwt));
        require(!config.permits(admin+"recover_owner",jwt) && !config.permits(admin+"bootstrap_owner",jwt));
        require(!config.permits(factor+"/../../admin/users",jwt) && !config.permits(factor,jwt) && !config.permits(OnlinePolicy.FACTORS+"/",jwt));
        require(!config.permits(OnlinePolicy.COMMUNITY,""));
        require(!config.permits(OnlinePolicy.COMMUNITY+"&sync=1",jwt));
        require(config.permits(OnlinePolicy.ROOMS,jwt));
        require(!config.permits(OnlinePolicy.ROOMS,"first.\r\nAuthorization:bad.third"));
        require(!config.permits(OnlinePolicy.ROOMS,""));
        require(!config.permits("//foreign.example/functions/v1/rooms",jwt));
        require(!config.permits(OnlinePolicy.ROOMS+"?sync=1&extra=1",jwt));
        // The files of the person: four calls and one address per file, always with the session, and nothing around them.
        String one="a0000000-0000-4000-8000-000000000001", file="progresso/"+one+"/english/"+one, up="/storage/v1/object/"+file, down="/storage/v1/object/authenticated/"+file;
        for (String call : new String[]{"ticket","commit","read","clear"})
            require(config.permits(OnlinePolicy.VAULT+call,jwt) && !config.permits(OnlinePolicy.VAULT+call,"") && OnlinePolicy.requestLimit(OnlinePolicy.VAULT+call)==4096);
        for (String call : new String[]{"sweep","swept","","read?x=1"}) require(!config.permits(OnlinePolicy.VAULT+call,jwt));
        require(config.permits(up,jwt) && !config.permits(up,"") && OnlinePolicy.method(up).equals("POST") && OnlinePolicy.requestLimit(up)==4000000 && OnlinePolicy.responseLimit(up)==64*1024);
        require(config.permits(down,jwt) && !config.permits(down,"") && OnlinePolicy.method(down).equals("GET") && OnlinePolicy.responseLimit(down)==4000000 && OnlinePolicy.requestLimit(down)==4096);
        for (String bad : new String[]{up+"?x=1",up+"/",up+"/../"+one,up.replace("english","chess"),up.replace("progresso","outro"),"/storage/v1/object/public/"+file,
                "/storage/v1/object/sign/"+file,"/storage/v1/object/upload/sign/"+file,"/storage/v1/object/list/progresso","/storage/v1/object/progresso","/storage/v1/bucket/progresso",up.toUpperCase(java.util.Locale.ROOT)})
            require(!config.permits(bad,jwt) && !OnlinePolicy.sendsFile(bad) && !OnlinePolicy.bringsFile(bad));
        require(OnlinePolicy.timeout(up)>60000 && OnlinePolicy.timeout(down)>60000 && OnlinePolicy.timeout(OnlinePolicy.SYNC)==12000);
        require(OnlinePolicy.requestLimit(OnlinePolicy.ROOMS)==3000);
        require(OnlinePolicy.requestLimit(OnlinePolicy.COMMUNITY)==14*1024);
        require(OnlinePolicy.requestLimit(OnlinePolicy.RUDE)==14*1024 && OnlinePolicy.requestLimit(admin+"rude")==26*1024);
        require(OnlinePolicy.responseLimit(OnlinePolicy.COMMUNITY)==512*1024);
        require(OnlinePolicy.requestLimit(OnlinePolicy.SYNC)>512*1024);
        require(OnlinePolicy.responseLimit(OnlinePolicy.SYNC)>512*1024);
        require(OnlinePolicy.responseLimit(OnlinePolicy.FACTORS)>=1024*1024);
        require(OnlinePolicy.responseLimit(factor+"/verify")==64*1024);
        for (String path : new String[]{null,"","/","/en-1/","/en-2/tokens.txt","/en-1/tokens.txt/","/en-1/../tokens.txt",
            "/en-1/tokens.txt?x=1","/en-1/tokens%2etxt","//evil.example/tokens.txt","/en-1/modelXint8.onnx"})
        checkGoogle(config.origin,key,jwt);
        OnlinePolicy recovery=new OnlinePolicy(config.origin,key,false,false,false,true);
        require(!config.permits(OnlinePolicy.RECOVER,""));
        require(!config.permits(OnlinePolicy.CHANGE_PASSWORD,jwt));
        require(recovery.permits(OnlinePolicy.RECOVER,""));
        require(recovery.permits(OnlinePolicy.VERIFY,""));
        require(!recovery.permits(OnlinePolicy.VERIFY,jwt));
        require(!recovery.permits(OnlinePolicy.RECOVER+"?redirect_to=https://other.example",""));
        require(recovery.permits(OnlinePolicy.CHANGE_PASSWORD,jwt));
        require(!recovery.permits(OnlinePolicy.CHANGE_PASSWORD,""));
        require(OnlinePolicy.method(OnlinePolicy.CHANGE_PASSWORD).equals("PUT"));
        require(OnlinePolicy.method(OnlinePolicy.VERIFY).equals("POST"));
        // Sign-up by email: the request, the code and the new password, only where it is on, and never with more than that.
        OnlinePolicy signup=new OnlinePolicy(config.origin,key,true,false,false,false);
        for (String path : new String[]{OnlinePolicy.SIGNUP,OnlinePolicy.RESEND,OnlinePolicy.VERIFY}) {
            require(signup.permits(path,"") && !signup.permits(path,jwt) && !signup.permits(path+"?redirect_to=https://other.example",""));
            require(!config.permits(path,"") && OnlinePolicy.method(path).equals("POST") && !OnlinePolicy.readOnly(path));
        }
        require(signup.permits(OnlinePolicy.CHANGE_PASSWORD,jwt) && !signup.permits(OnlinePolicy.CHANGE_PASSWORD,""));
        require(!signup.permits(OnlinePolicy.RECOVER,"") && !recovery.permits(OnlinePolicy.SIGNUP,"") && !recovery.permits(OnlinePolicy.RESEND,""));
        for (String path : new String[]{"/auth/v1/otp","/auth/v1/magiclink","/auth/v1/invite","/auth/v1/admin/users"})
            require(!signup.permits(path,"") && !signup.permits(path,jwt));
        for (String area : new String[]{"capacity","capacity_read"}) {
            require(config.permits("/rest/v1/rpc/lance_admin_"+area,jwt));
            require(!config.permits("/rest/v1/rpc/lance_admin_"+area,""));
        }
        for (String area : new String[]{"capacity_config","capacity_measure","capacity_plan","capacity_","capacity?x=1"}) {
            require(!config.permits("/rest/v1/rpc/lance_admin_"+area,jwt));
        }
        require(OnlinePolicy.publicGames("/lichess/Ana_1/30/0").startsWith("https://lichess.org/api/games/user/Ana_1?max=30&perfType="));
        require(OnlinePolicy.publicGames("/lichess/Ana_1/100/1790000000000").contains("&since=1790000000000&"));
        require("https://api.chess.com/pub/player/ana-1/games/archives".equals(OnlinePolicy.publicGames("/chesscom/Ana-1/archives")));
        require("https://api.chess.com/pub/player/ana-1/games/2026/12".equals(OnlinePolicy.publicGames("/chesscom/Ana-1/2026/12")));
        for (String bad : new String[]{null,"","/lichess/Ana/31/0","/lichess/../10/0","/lichess/a%2Fb/10/0","/lichess/Ana/10/0/x","/lichess/Ana/10/0?x=1",
                "/chesscom/Ana/2026/13","/chesscom/Ana/archives/","/chesscom/Ana/stats","/outro/Ana/10/0","/lichess/Ana\n/10/0"}) {
            require(OnlinePolicy.publicGames(bad)==null);
        }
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
        require(openSignup.permits(GoogleOAuthPolicy.SETTINGS,"") && openSignup.permits(GoogleOAuthPolicy.EXCHANGE,""));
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
        // As the server sends them back: in the query and again in the fragment.
        String refused=GoogleOAuthPolicy.CALLBACK+"?error=access_denied&error_code=&error_description=lance_signup_closed&flow="+flow+"#error=access_denied&error_description=lance_signup_closed&sb=";
        require("closed".equals(GoogleOAuthPolicy.refusal(refused,flow)) && GoogleOAuthPolicy.returnedCode(refused,flow)==null);
        require("busy".equals(GoogleOAuthPolicy.refusal(refused.replace("signup_closed","signup_busy"),flow)));
        require("closed".equals(GoogleOAuthPolicy.refusal(refused.replace("signup_closed","signup_refused"),flow)));
        require("exists".equals(GoogleOAuthPolicy.refusal(refused.replace("lance_signup_closed","database+error+on+committing%3A+ERROR%3A+lance_account_exists+(SQLSTATE+42501)"),flow)));
        require("cancelled".equals(GoogleOAuthPolicy.refusal(refused.replace("lance_signup_closed","no"),flow)));
        require("failed".equals(GoogleOAuthPolicy.refusal(refused.replace("lance_signup_closed","no").replace("access_denied","server_error"),flow)));
        for (String wrong : new String[]{null,"",refused.replace(flow,flow.replace('1','a')),refused.replace("/google","/other"),
                refused.replace("lancemate:","other:"),callback,refused.replace("&flow","&code=x&flow")})
            require(GoogleOAuthPolicy.refusal(wrong,flow)==null);
    }
    private static void require(boolean value) { if (!value) throw new AssertionError("Política online incorreta."); }
}
