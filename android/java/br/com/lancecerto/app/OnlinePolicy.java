/* SPDX-License-Identifier: AGPL-3.0-only */
package br.com.lancecerto.app;

final class OnlinePolicy {
    static final String NATIVE_ORIGIN = "https://appassets.androidplatform.net";
    static final String LOGIN = "/auth/v1/token?grant_type=password";
    static final String REFRESH = "/auth/v1/token?grant_type=refresh_token";
    static final String SIGNUP = "/auth/v1/signup";
    static final String LOGOUT = "/auth/v1/logout?scope=local";
    static final String RESEND = "/auth/v1/resend";
    static final String RECOVER = "/auth/v1/recover";
    static final String VERIFY = "/auth/v1/verify";
    static final String CHANGE_PASSWORD = "/auth/v1/user";
    static final String ROOMS = "/functions/v1/rooms";
    static final String SYNC = ROOMS + "?sync=1";
    /** The four numbers that say whether another device changed something; see account-sync.js. */
    static final String SYNC_VERSIONS = "/rest/v1/rpc/lance_sync_versions";
    /** The list of everyone, the support to a suggestion, and what the author lets others see. */
    static final String COMMUNITY_LIST = "/rest/v1/rpc/lance_community", COMMUNITY_MINE = "/rest/v1/rpc/lance_my_shared",
            COMMUNITY_VOTE = "/rest/v1/rpc/lance_vote", COMMUNITY_SHARE = "/rest/v1/rpc/lance_share_contribution",
            RUDE = "/rest/v1/rpc/lance_rude";
    static final String COMMUNITY = ROOMS + "?community=1";
    /** The files with the whole English of the person (vault.js): four fixed calls, and one address for each file, that only its owner may use. */
    static final String VAULT = "/rest/v1/rpc/lance_vault_";
    private static final String UUID = "[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}", FILE = "progresso/" + UUID + "/english/" + UUID;
    /** The largest file; the same number is in the migration 053 and in android-online.js. */
    static final int FILE_LIMIT = 4000000;
    static final String REPORT = "/rest/v1/rpc/lance_report_content";
    static final String FAULT = "/rest/v1/rpc/lance_report_fault";
    /** Goals of the support screen, open to everyone; and the button of the owner that turns the LivePix notices on. */
    static final String SUPPORT = "/rest/v1/rpc/lance_support";
    static final String SUPPORT_CONNECT = "/functions/v1/support";
    /** The thank you of who gave: what the person asked, asking, giving up and showing the badge. */
    static final String SPONSOR = "/rest/v1/rpc/lance_sponsor";
    static final String MY_MEASURES = "/rest/v1/rpc/lance_my_measures";
    static final String REPLY_MEASURE = "/rest/v1/rpc/lance_reply_measure";
    /** Invitations with the app closed: the code, its cancellation and, only for NoticeCheckJob, the quantities. */
    static final String NOTICE_CODE = "/rest/v1/rpc/lance_notice_code";
    static final String NOTICE_FORGET = "/rest/v1/rpc/lance_notice_forget";
    static final String NOTICE_COUNTS = "/rest/v1/rpc/lance_notice_counts";
    /** How many invitations wait, for the signed-in person, without a call of the server function. */
    static final String WAITING = "/rest/v1/rpc/lance_waiting";
    /** What changed in the game or in the queue of the signed-in person, without a call of the server function. */
    static final String LOOK = "/rest/v1/rpc/lance_look";
    private static final String ADMIN = "/rest/v1/rpc/lance_admin_";
    /** A new member of the team turns on an authenticator; the service accepts it only from the signed-in person. */
    static final String FACTORS = "/auth/v1/factors";
    static final int CHUNK = 12 * 1024;
    static final int SYNC_REQUEST = 512 * 1024 + 4096;
    static final int SYNC_RESPONSE = 576 * 1024;
    final String origin;
    final String key;
    final boolean allowSignup;
    final boolean realtime;
    final boolean googleOAuth;
    final boolean emailRecovery;

    OnlinePolicy(String origin, String key, boolean allowSignup, boolean realtime) {
        this(origin,key,allowSignup,realtime,false);
    }

    OnlinePolicy(String origin, String key, boolean allowSignup, boolean realtime, boolean googleOAuth) {
        this(origin,key,allowSignup,realtime,googleOAuth,false);
    }

    OnlinePolicy(String origin, String key, boolean allowSignup, boolean realtime, boolean googleOAuth, boolean emailRecovery) {
        if (origin==null || !origin.matches("https://[a-z0-9]+\\.supabase\\.co/?")
                || key==null || !key.matches("sb_publishable_[A-Za-z0-9_-]{15,180}")) {
            throw new IllegalArgumentException("Configuração inválida.");
        }
        this.origin=origin.endsWith("/")?origin.substring(0,origin.length()-1):origin;
        this.key=key;
        this.allowSignup=allowSignup;
        this.realtime=realtime;
        this.googleOAuth=googleOAuth;
        this.emailRecovery=emailRecovery;
    }

    static String contentSecurityPolicy(OnlinePolicy realtimePolicy) {
        String sockets = realtimePolicy!=null && realtimePolicy.realtime
                ? " wss://" + realtimePolicy.origin.substring("https://".length()) + "/realtime/v1/websocket"
                : "";
        return "connect-src " + NATIVE_ORIGIN + sockets + "; frame-src " + NATIVE_ORIGIN + "; object-src 'none'; base-uri 'none'; script-src-attr 'none'";
    }

    // Public games of one player: two fixed addresses, a username and numbers. Anything else is refused.
    static String publicGames(String path) {
        if (path==null) return null;
        java.util.regex.Matcher lichess=java.util.regex.Pattern
                .compile("/lichess/([A-Za-z0-9][A-Za-z0-9_-]{1,29})/(10|30|50|100)/(0|[1-9][0-9]{12})").matcher(path);
        if (lichess.matches()) {
            return "https://lichess.org/api/games/user/"+lichess.group(1)+"?max="+lichess.group(2)
                    +("0".equals(lichess.group(3))?"":"&since="+lichess.group(3))
                    +"&perfType=ultraBullet,bullet,blitz,rapid,classical,correspondence&clocks=false&evals=false&opening=false";
        }
        java.util.regex.Matcher chesscom=java.util.regex.Pattern
                .compile("/chesscom/([A-Za-z0-9][A-Za-z0-9_-]{2,24})/(archives|20[0-9]{2}/(?:0[1-9]|1[0-2]))").matcher(path);
        return chesscom.matches()?"https://api.chess.com/pub/player/"
                +chesscom.group(1).toLowerCase(java.util.Locale.ROOT)+"/games/"+chesscom.group(2):null;
    }

    boolean permits(String path, String token) {
        if (LOGIN.equals(path) || REFRESH.equals(path) || allowSignup&&(SIGNUP.equals(path)||RESEND.equals(path))
                || emailRecovery&&RECOVER.equals(path) || (emailRecovery||allowSignup)&&VERIFY.equals(path)
                || googleOAuth&&(GoogleOAuthPolicy.SETTINGS.equals(path)||GoogleOAuthPolicy.EXCHANGE.equals(path))) {
            return token!=null && token.isEmpty();
        }
        // Content reports: with or without an account. The server only accepts them; nobody reads them back here.
        if (SUPPORT.equals(path)) return token!=null && token.isEmpty();
        if ((REPORT.equals(path) || FAULT.equals(path) || NOTICE_FORGET.equals(path)) && token!=null && token.isEmpty()) return true;
        return (ROOMS.equals(path) || SYNC.equals(path) || COMMUNITY.equals(path) || LOGOUT.equals(path) || REPORT.equals(path) || FAULT.equals(path)
                || SYNC_VERSIONS.equals(path) || MY_MEASURES.equals(path) || REPLY_MEASURE.equals(path) || NOTICE_CODE.equals(path)
                || WAITING.equals(path) || LOOK.equals(path)
                || COMMUNITY_LIST.equals(path) || COMMUNITY_MINE.equals(path) || COMMUNITY_VOTE.equals(path) || COMMUNITY_SHARE.equals(path) || RUDE.equals(path)
                || vault(path)
                || SPONSOR.equals(path) || (SPONSOR+"_ask").equals(path) || (SPONSOR+"_cancel").equals(path) || (SPONSOR+"_show").equals(path)
                || adminRead(path) || (ADMIN+"review_report").equals(path) || (ADMIN+"review_contribution").equals(path) || (ADMIN+"show_contribution").equals(path)
                // The team screen. The server requires the owner and a recent authenticator code.
                || (ADMIN+"set_member").equals(path) || (ADMIN+"signups_set").equals(path)
                || (ADMIN+"decide_content").equals(path) || (ADMIN+"block_reporter").equals(path)
                || (ADMIN+"unblock_reporter").equals(path)
                || (ADMIN+"measure").equals(path) || (ADMIN+"lift").equals(path)
                || (ADMIN+"reply_seen").equals(path) || (ADMIN+"decide_faults").equals(path)
                || SUPPORT_CONNECT.equals(path) || (ADMIN+"support_save").equals(path)
                || (ADMIN+"support_gift").equals(path) || (ADMIN+"support_undo").equals(path)
                || (ADMIN+"support_dollar").equals(path) || (ADMIN+"support_rate").equals(path)
                || (ADMIN+"support_month").equals(path)
                || (ADMIN+"sponsor_give").equals(path) || (ADMIN+"sponsor_refuse").equals(path)
                || (ADMIN+"sponsor_renew").equals(path) || (ADMIN+"sponsor_end").equals(path)
                || (ADMIN+"sponsor_open").equals(path)
                // Marks one alert as read. Changing limits stays in the web panel.
                || (ADMIN+"capacity_read").equals(path)
                || FACTORS.equals(path)
                || path!=null && path.matches("/auth/v1/factors/[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}/(?:challenge|verify)")
                // A new account writes its password again after the code; see new-account.js.
                || (emailRecovery||allowSignup)&&CHANGE_PASSWORD.equals(path)
                || googleOAuth&&GoogleOAuthPolicy.isLink(path))
                && token!=null && token.length()<=8192
                && token.matches("[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+");
    }

    private static boolean adminRead(String path) {
        return (ADMIN+"entry").equals(path) || (ADMIN+"access").equals(path)
                || (ADMIN+"reports").equals(path) || (ADMIN+"report_history").equals(path)
                || (ADMIN+"contributions").equals(path) || (ADMIN+"community").equals(path) || (ADMIN+"audit").equals(path)
                || (ADMIN+"capacity").equals(path) || (ADMIN+"staff").equals(path)
                || (ADMIN+"pending").equals(path) || (ADMIN+"names").equals(path)
                || (ADMIN+"content_reports").equals(path) || (ADMIN+"report_blocks").equals(path)
                || (ADMIN+"content_waiting").equals(path) || (ADMIN+"measures").equals(path)
                || (ADMIN+"find").equals(path) || (ADMIN+"report_queue").equals(path)
                || (ADMIN+"measure_replies").equals(path) || (ADMIN+"faults").equals(path)
                || (ADMIN+"faults_waiting").equals(path) || (ADMIN+"test_runs").equals(path)
                || (ADMIN+"signups").equals(path) || (ADMIN+"invited").equals(path)
                || (ADMIN+"support").equals(path) || (ADMIN+"sponsors").equals(path)
                || (ADMIN+"rude").equals(path) || (ADMIN+"rude_names").equals(path);
    }
    static boolean readOnly(String path) {
        return GoogleOAuthPolicy.SETTINGS.equals(path)||GoogleOAuthPolicy.isLink(path)||bringsFile(path);
    }

    static String method(String path) {
        return CHANGE_PASSWORD.equals(path)?"PUT":readOnly(path)?"GET":"POST";
    }

    static boolean sendsFile(String path) { return path!=null && path.matches("/storage/v1/object/" + FILE); }

    static boolean bringsFile(String path) { return path!=null && path.matches("/storage/v1/object/authenticated/" + FILE); }

    private static boolean vault(String path) {
        return (VAULT+"ticket").equals(path) || (VAULT+"commit").equals(path) || (VAULT+"read").equals(path) || (VAULT+"clear").equals(path)
                || sendsFile(path) || bringsFile(path);
    }

    /** A file on a slow network needs more than the 12 seconds of an ordinary answer. */
    static int timeout(String path) { return sendsFile(path)||bringsFile(path)?80000:12000; }

    static int requestLimit(String path) {
        if (sendsFile(path)) return FILE_LIMIT;
        if (SYNC.equals(path)) return SYNC_REQUEST;
        if (COMMUNITY.equals(path) || REPORT.equals(path) || RUDE.equals(path)) return 14*1024;
        if ((ADMIN+"rude").equals(path)) return 26*1024;
        if (FAULT.equals(path) || (ADMIN+"decide_faults").equals(path)) return 26*1024;
        // A motive of 500 and a reply of 1000 characters, in the longest encoding.
        if ((ADMIN+"measure").equals(path) || (ADMIN+"lift").equals(path) || REPLY_MEASURE.equals(path)) return 14*1024;
        if ((ADMIN+"decide_content").equals(path) || (ADMIN+"support_save").equals(path)) return 12*1024;
        return ROOMS.equals(path)?3000:4096;
    }

    static int responseLimit(String path) {
        if (bringsFile(path)) return FILE_LIMIT;
        if (SYNC.equals(path)) return SYNC_RESPONSE;
        if (COMMUNITY.equals(path) || COMMUNITY_LIST.equals(path) || COMMUNITY_MINE.equals(path)) return 512*1024;
        if (adminRead(path) || MY_MEASURES.equals(path)) return 512*1024;
        // The key comes with its drawing: 350 KB for a short email, 900 KB for the longest one.
        if (FACTORS.equals(path)) return 1536*1024;
        return 64*1024;
    }
}
