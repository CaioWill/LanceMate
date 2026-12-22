package br.com.lancecerto.test;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.Instrumentation;
import android.app.UiAutomation;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.pm.ProviderInfo;
import android.content.pm.ActivityInfo;
import android.database.Cursor;
import android.graphics.Rect;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.Base64;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.UUID;
import org.json.JSONObject;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.accessibilityservice.AccessibilityService;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityManager;
import android.webkit.WebView;
import android.widget.Button;

import java.util.ArrayList;
import java.util.function.Predicate;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

public final class StartupCheck extends Instrumentation {
    private String mode;
    private Bundle options;

    @Override
    public void onCreate(Bundle arguments) {
        super.onCreate(arguments);
        options = arguments;
        mode = arguments == null ? null : arguments.getString("mode");
        start();
    }

    @Override
    public void onStart() {
        Bundle result = new Bundle();
        try {
            if ("updates".equals(mode)) {
                checkUpdateProvider();
                result.putString("stream", "\nPASS: provedor privado, leitura por URI, metadados e recusa de escrita.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("native-online".equals(mode)) {
                checkOnlineBridge();
                result.putString("stream", "\nPASS: transporte Android recusou rotas, tokens e blocos inválidos.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            Intent intent = new Intent(Intent.ACTION_MAIN);
            intent.setClassName(getTargetContext().getPackageName(), "br.com.lancecerto.app.MainActivity");
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            Activity app = startActivitySync(intent);
            AtomicReference<WebView> view = new AtomicReference<>();
            runOnMainSync(() -> view.set(findWebView(app.getWindow().getDecorView())));
            WebView web = view.get();
            if (web == null) throw new AssertionError("WebView ausente");
            if ("recovery".equals(mode)) {
                runOnMainSync(() -> web.loadUrl("chrome://crash"));
                awaitRecoveryButton(app);
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: renderizador encerrado e tela nativa de recuperação.\n");
                finish(Activity.RESULT_OK, result);
                return;
            }
            awaitJs(web, "document.querySelector('#ttl')?.textContent === (typeof uiText==='function'?uiText('Aprender'):'Aprender')"
                    + " && document.querySelectorAll('#board .sq').length === 64");
            awaitJs(web, "location.origin === 'https://appassets.androidplatform.net'");
            awaitJs(web, "typeof maiaMove === 'function'");
            if ("update-state".equals(mode) || "update-state-beta67".equals(mode)) {
                String keys="update-state-beta67".equals(mode)?"DATA_KEYS.filter(key=>key!=='lcNotebook')":"DATA_KEYS";
                awaitJs(web, "(() => { historyReady.then(async () => {"
                        + "const history=await historyStore.snapshot();"
                        + "const local="+keys+".map(key=>localStorage.getItem(key));"
                        + "const bytes=new TextEncoder().encode(JSON.stringify([history,local]));"
                        + "const digest=await crypto.subtle.digest('SHA-256',bytes);"
                        + "window.lcUpdateDigest=Array.from(new Uint8Array(digest),"
                        + "byte=>byte.toString(16).padStart(2,'0')).join(''); }); return true; })()");
                awaitJs(web, "typeof window.lcUpdateDigest==='string'", "Resumo local do Histórico e das preferências");
                String digest = readJs(web, "window.lcUpdateDigest");
                if (!digest.matches("\"[0-9a-f]{64}\"")) throw new AssertionError("Resumo inválido");
                runOnMainSync(app::finish);
                result.putString("digest", digest.substring(1, digest.length()-1));
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("beta66-smoke".equals(mode)) {
                checkCalculationAndPremove(web);
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: cálculo com duas defesas, lance antecipado contra Maia e relógio humano.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("beta67-smoke".equals(mode)) {
                checkPersonalCalculation(web);
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: visualização sem mover peças e cálculo de partida própria com Stockfish.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("beta68-smoke".equals(mode)) {
                checkTutorFollowUp(web);
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: evidência Stockfish, posição complementar e dúvida do Caderno no Treino.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("beta69-smoke".equals(mode)) {
                awaitJs(web,"document.title==='LanceMate' && document.querySelector('#appNav [data-t=aprender]').getAttribute('aria-current')==='page'");
                awaitJs(web,"document.querySelectorAll('.learn-home [data-section]').length===11"
                        + " && !!document.querySelector('.journeygrid [data-section=training]')"
                        + " && !!document.querySelector('.explorelist [data-section=masters]')");
                awaitJs(web,"(() => { document.querySelector('[data-section=lab]').click(); return learnSection==='lab'; })()");
                sendKeyDownUpSync(KeyEvent.KEYCODE_BACK);
                awaitJs(web,"learnSection==='home'");
                awaitJs(web,"(() => { document.querySelector('[data-t=jogar]').click(); return tab==='jogar'; })()");
                awaitJs(web,"(() => { document.querySelector('#openPhysicalClock').click(); return document.querySelector('#physicalClock').open; })()");
                sendKeyDownUpSync(KeyEvent.KEYCODE_BACK);
                awaitJs(web,"tab==='jogar' && !document.querySelector('#physicalClock').open");
                sendKeyDownUpSync(KeyEvent.KEYCODE_BACK);
                awaitJs(web,"tab==='aprender'");
                checkTutorFollowUp(web);
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: navegação LanceMate, percurso, retorno contextual e Stockfish no tutor.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("beta70-smoke".equals(mode)) {
                awaitJs(web,"(document.querySelector('[data-t=more]').click(),tab==='more' && document.querySelector('#moreAdmin').hidden)");
                awaitJs(web,"(document.querySelector('#moreProfile').click(),tab==='profile')");
                awaitJs(web,"(document.querySelector('#profileAchievements').click(),tab==='achievements')");
                awaitJs(web,"document.querySelectorAll('#achievementsPage img').length===6"
                        + " && [...document.querySelectorAll('#achievementsPage img')].every(img=>img.complete && img.naturalWidth>0)");
                sendKeyDownUpSync(KeyEvent.KEYCODE_BACK);
                awaitJs(web,"tab==='profile'");
                awaitJs(web,"(document.querySelector('[data-t=aprender]').click(),true)");
                awaitJs(web,"(document.querySelector('[data-section=masters]').click(),learnSection==='masters')");
                awaitJs(web,"(persistChapter=()=>{},document.querySelector('[data-master]').click(),!!master)");
                awaitJs(web,"!!document.querySelector('.library-reader-chapter') && document.querySelectorAll('#board .sq').length===64");
                awaitJs(web,"(document.querySelector('[data-t=jogar]').click(),true)");
                awaitJs(web,"(document.querySelector('#quickOnline').click(),tab==='online')");
                awaitJs(web,"!!document.querySelector('#roomGoogle') && !document.querySelector('#roomSignup')"
                        + " && !!document.querySelector('#roomLogin .auth-intent') && googleAccountAvailable()"
                        + " && document.querySelector('#roomLogin img')?.naturalWidth>0");
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: perfil, conquistas, retorno Android, leitor e entrada Google na busca privada.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("beta60-smoke".equals(mode)) {
                awaitJs(web,"historyStore.database.version===4 && H.length<=50 && !analysesReady");
                awaitJs(web,"(document.querySelector('[data-section=training]').click(),true)");
                awaitJs(web,"!!document.querySelector('#trainingMinutes') && trainingHistoryGames.length<=20 && !analysesReady");
                awaitJs(web,"((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()),tab==='hist')");
                awaitJs(web,"!!document.querySelector('#historyLoadProfile') && document.querySelectorAll('.history-item').length<=50");
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: banco v4, treino com amostra limitada e Histórico paginado na beta60.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("history-v3-seed".equals(mode)||"history-v3-verify".equals(mode)) {
                if (!"br.com.lancecerto.restorecheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio do histórico v3.");
                }
                if ("history-v3-seed".equals(mode)) {
                    awaitJs(web,"(() => {if(historyStore.database.version!==2)return false;"
                            + "const seed={m:'bot',r:'Empate',d:'Ensaio de índice v3',mv:['e4'],fav:1,"
                            + "notes:{0:'Nota de migração'},an:[{san:'e4'}],av:5,ratingAfter:{me:1510,n:1501}};"
                            + "addHistoryGame(seed);for(let i=0;i<50;i++){"
                            + "addHistoryGame({m:'2p',r:'Empate',d:'Preenchimento v3',mv:['d4']});}"
                            + "historyWrites.then(()=>window.historyV3Seed=failedHistoryWrites.size===0);return true;})()");
                    awaitJs(web,"window.historyV3Seed===true");
                } else {
                    awaitJs(web,"historyStore.database.version>=3 && H.length===50 && !basicHistoryReady"
                            + " && !analysesReady && RT.me===1510 && RT.n===1501");
                    awaitJs(web,"((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()),tab==='hist')");
                    awaitJs(web,"!basicHistoryReady && document.querySelectorAll('.history-item').length===50");
                    awaitJs(web,"(document.querySelector('#historyNext').click(),true)");
                    awaitJs(web,"document.querySelector('.history-item')?.textContent.includes('Ensaio de índice v3')"
                            + " && !basicHistoryReady && H.length===50"
                            + " && document.querySelector('.history-item .st')?.getAttribute('aria-pressed')==='true'");
                    awaitJs(web,"(document.querySelector('.history-item .history-open').click(),"
                            + "R.g.notes[0]==='Nota de migração' && R.an[0].san==='e4')");
                    awaitJs(web,"((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()),tab==='hist')");
                    awaitJs(web,"(document.querySelector('#historyLoadStats').click(),true)");
                    awaitJs(web,"basicHistoryReady && !analysesReady && !!document.querySelector('#statsPeriod')");
                }
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: "+mode+" no pacote isolado.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("beta59-smoke".equals(mode)) {
                awaitJs(web,"(document.querySelector('[data-t=jogar]').click(),!!document.querySelector('#openPhysicalClock'))");
                awaitJs(web,"(document.querySelector('#openPhysicalClock').click(),document.querySelector('#physicalClock').open)");
                awaitJs(web,"(lanceNativeBack(),!document.querySelector('#physicalClock').open)");
                awaitJs(web,"(document.querySelector('[data-t=aprender]').click(),!!document.querySelector('[data-section=curriculum]'))");
                awaitJs(web,"(document.querySelector('[data-section=curriculum]').click(),!!document.querySelector('[data-curriculum=lucena-bridge]'))");
                awaitJs(web,"((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()),tab==='hist')");
                awaitJs(web,"!!document.querySelector('#statsPeriod') && !!document.querySelector('#historyLoadProfile') && !analysesReady");
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: beta59 abriu relógio, currículo de Lucena e Histórico com análises por página.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("physical-clock".equals(mode)) {
                if (!"br.com.lancecerto.restorecheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio do relógio.");
                }
                runOnMainSync(()->app.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
                checkPhysicalClock(app,web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: relógio presencial, toques repetidos, rotação, segundo plano, bandeira e retorno nativo.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("arena-layout".equals(mode)) {
                if (!"br.com.lancecerto.restorecheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio da Arena.");
                }
                runOnMainSync(()->app.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
                checkArenaLayout(app,web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: 64 casas quadradas por tabuleiro, mínimo e máximo, retrato e paisagem, tabuleiro principal invertido.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("analysis-lazy".equals(mode)) {
                if (!"br.com.lancecerto.historycheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio das análises.");
                }
                awaitJs(web,"H[0]?.d==='Teste de armazenamento' && !analysesReady && !('an' in H[0])");
                awaitJs(web,"(document.querySelector('[data-section=training]')?.click(),"
                        + "document.querySelector('#trainingMinutes')!==null && !analysesReady)");
                awaitJs(web,"((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()),"
                        + "document.querySelector('.history-item .st')?.getAttribute('aria-pressed')==='true' && H[0].an?.[0].san==='c4')");
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: início sem análises e leitura ao abrir o Treino personalizado.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("analysis-store-seed".equals(mode) || "analysis-store-upgrade".equals(mode)) {
                if (!"br.com.lancecerto.historycheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio das análises.");
                }
                if ("analysis-store-seed".equals(mode)) {
                    awaitJs(web,"(() => {if(historyStore.database.version!==1)return false;"
                            + "const game={m:'2p',r:'Empate',d:'Teste de armazenamento',mv:['c4'],"
                            + "notes:{0:'Revisar ♞'},fav:1,an:[{san:'c4'}],av:5};"
                            + "addHistoryGame(game).then(()=>{window.analysisSeedSaved=true;});return true;})()");
                    awaitJs(web,"window.analysisSeedSaved===true");
                } else {
                    awaitJs(web,"historyStore.database.version>=2 && H[0]?.d==='Teste de armazenamento'"
                            + " && !('an' in H[0]) && H[0].fav===1 && H[0].notes[0]==='Revisar ♞'");
                    awaitJs(web,"(() => {savedHistory({includeAnalysis:false}).then(({entries})=>{"
                            + "window.analysisSeparated=!('an' in entries[0].game)&&!('av' in entries[0].game);"
                            + "});return true;})()");
                    awaitJs(web,"window.analysisSeparated===true");
                    awaitJs(web,"((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()),H[0].an?.[0].san==='c4')");
                }
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: "+mode+" no pacote isolado.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("restore-interrupt".equals(mode) || "restore-recover".equals(mode)) {
                if (!"br.com.lancecerto.historycheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio de recuperação.");
                }
                if ("restore-interrupt".equals(mode)) {
                    awaitJs(web,"(() => {savedHistory().then(async({revision})=>{"
                            + "await historyStore.replace([{m:'2p',r:'Empate',d:'Teste de restauração',mv:['e4']}],revision);"
                            + "writeSaved('lcPrefs',{botName:'Original do ensaio'});"
                            + "const next=(await savedHistory()).revision;"
                            + "await historyStore.prepareRestore(next,{id:'interrupted-android',previousMarker:restoreMarker(),"
                            + "before:{lcPrefs:localStorage.getItem('lcPrefs')},after:{lcPrefs:'{\"botName\":\"Incompleto\"}'}});"
                            + "localStorage.setItem(RESTORE_MARKER,'writing:interrupted-android');"
                            + "writeSaved('lcPrefs',{botName:'Incompleto'});window.restoreInterruptionReady=true;});return true;})()");
                    awaitJs(web,"window.restoreInterruptionReady===true");
                    SystemClock.sleep(6000);
                } else {
                    awaitJs(web,"H.length===1 && H[0].mv[0]==='e4' && prefs.botName==='Original do ensaio'"
                            + " && restoreMarker()!=='writing:interrupted-android'");
                    awaitJs(web,"(() => {savedHistory().then(async snapshot=>{"
                            + "await historyStore.prepareRestore(snapshot.revision,{id:'recovery-verified'});"
                            + "await historyStore.recoverRestore(restoreMarker,applyRestoreSettings,'recovery-verified');"
                            + "window.restoreJournalCleared=true;});return true;})()");
                    awaitJs(web,"window.restoreJournalCleared===true");
                }
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: "+mode+" da restauração no pacote isolado.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("history-delete".equals(mode)) {
                if (!"br.com.lancecerto.historycheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio de exclusão.");
                }
                awaitJs(web, "(() => {window.historyDeleteKey=Date.now();"
                        + "const entry={m:'2p',variant:'pgn',d:'Teste',r:'Importada',mv:['e4'],fav:0};"
                        + "addHistoryGame({...entry,playedAt:historyDeleteKey});"
                        + "addHistoryGame({...entry,playedAt:historyDeleteKey+1});return true;})()");
                awaitJs(web, "((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()),!!document.querySelector('[data-delete-history]'))");
                awaitJs(web, "(document.querySelector('[data-delete-history]').click(),!!document.querySelector('#historyDeleteCancel'))");
                awaitJs(web, "(document.querySelector('#historyDeleteCancel').click(),H[0].playedAt===historyDeleteKey+1)");
                awaitJs(web, "(document.querySelector('[data-delete-history]').click(),!!document.querySelector('#historyDeleteConfirm'))");
                awaitJs(web, "(document.querySelector('#historyDeleteConfirm').click(),true)");
                awaitJs(web, "H[0].playedAt===historyDeleteKey && !document.querySelector('#historyDeleteConfirm')");
                awaitJs(web,"(() => {window.historyDeletionVerified=false; savedHistory().then(({entries})=>{"
                        + "window.historyDeletionVerified=entries[0].game.playedAt===historyDeleteKey"
                        + " && !entries.some(({game})=>game.playedAt===historyDeleteKey+1);});return true;})()");
                awaitJs(web, "window.historyDeletionVerified===true");
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: exclusão seletiva com cancelamento e confirmação no pacote isolado.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("tutor-lucena".equals(mode) || "tutor-square".equals(mode)) {
                if (!"br.com.lancecerto.restorecheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio do tutor.");
                }
                boolean square = "tutor-square".equals(mode);
                String fen = square ? "8/8/8/8/8/5k2/2P5/7K b - - 0 1" : "5R2/8/8/3r4/5k2/8/2K2p2/8 b - - 0 7";
                String move = square ? "Kf2" : "Ke4";
                String button = square ? "#reviewSquare" : "#reviewLucena";
                String lesson = square ? "SQUARE_RULE_ID" : "LUCENA_ID";
                String evidence = square ? "c2" : "f5";
                awaitJs(web,"(() => {const game={m:'2p',r:'Importada',d:'Ensaio do tutor',mine:'b',"
                        + "variant:'pgn',initialFen:'" + fen + "',mv:['" + move + "']};"
                        + "addHistoryGame(game).then(()=>window.tutorGameSaved=true);return true;})()");
                awaitJs(web,"window.tutorGameSaved===true");
                awaitJs(web,"(openG(0),document.querySelector('#engineReview').click(),!!document.querySelector('#runAnalysis'))");
                awaitJs(web,"(() => {const level=document.querySelector('#analysisLevel');level.value='full';"
                        + "level.dispatchEvent(new Event('change'));document.querySelector('#runAnalysis').click();return true;})()");
                awaitJs(web,"R.an?.[0]?.source===STOCKFISH_SOURCE && !R.loading");
                awaitJs(web,"(go(1),!!document.querySelector('" + button + "') && document.querySelector('#msg').textContent.includes('" + evidence + "'))");
                awaitJs(web,"(document.querySelector('" + button + "').click(),studio.curriculum===" + lesson + ")");
                awaitJs(web,"(document.querySelector('#curriculumReturn').click(),tab==='rev' && R.idx===1 && R.g.mv[0]==='" + move + "')");
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: Stockfish analisou a posição com as pretas e o tutor abriu a lição com retorno ao lance de origem.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("curriculum-lucena".equals(mode)) {
                if (!"br.com.lancecerto.restorecheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio do currículo.");
                }
                awaitJs(web,"(document.querySelector('[data-section=endings]').click(),"
                        + "!!document.querySelector('[data-study=lucena]'))");
                awaitJs(web,"(document.querySelector('[data-study=lucena]').click(),!!document.querySelector('#studioLucena'))");
                awaitJs(web,"(document.querySelector('#studioLucena').click(),studio.curriculum===LUCENA_ID)");
                awaitJs(web,"(() => {for (let ply=0;ply<3;ply++) document.querySelector('#curriculumContinue').click();"
                        + "const diagram=!!document.querySelector('.curriculum-diagram');"
                        + "document.querySelector('#curriculumPrevious').click();return diagram && g.history().length===2;})()");
                awaitJs(web,"(() => {for (let ply=2;ply<17;ply++) document.querySelector('#curriculumContinue').click();"
                        + "return g.get('b8')?.type==='q' && g.in_check();})()");
                awaitJs(web,"(document.querySelector('#curriculumContinue').click(),studio.stage==='contrast')");
                awaitJs(web,"(document.querySelector('#curriculumContinue').click(),studio.stage==='practice')");
                awaitJs(web,"(tap('d4'),tap('b4'),studio.done && g.history()[0]==='Rb4')");
                awaitJs(web,"(document.querySelector('#curriculumContinue').click(),studio.stage==='transfer' && flip)");
                awaitJs(web,"(tap('d5'),tap('f5'),studio.done && g.history()[0]==='Rf5')");
                runOnMainSync(web::reload);
                awaitJs(web,"typeof curriculumProgress==='function' && curriculumProgress(LUCENA_ID).transfer===true"
                        + " && Number.isFinite(curriculumProgress(LUCENA_ID).due)");
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: Lucena, exemplo reversível até promoção, prática, cores trocadas e progresso após recarga.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("tutor-diagnostic".equals(mode)) {
                if (!"br.com.lancecerto.restorecheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o diagnóstico.");
                }
                awaitJs(web,"(document.querySelector('[data-section=training]').click(),true)");
                awaitJs(web,"!!document.querySelector('#diagnosticStart')");
                awaitJs(web,"(document.querySelector('#diagnosticStart').click(),studio.diagnostic && studio.index===0)");
                awaitJs(web,"(document.querySelector('#diagnosticSkip').click(),diagnosticAnswers()[0]==='skipped')");
                awaitJs(web,"(document.querySelector('#diagnosticNext').click(),studio.index===1)");
                awaitJs(web,"(tap('c3'),tap('e5'),window.diagnosticBeforeReload=true,diagnosticAnswers()[1]==='found')");
                runOnMainSync(web::reload);
                awaitJs(web,"window.diagnosticBeforeReload===undefined && typeof diagnosticAnswers==='function' && diagnosticAnswers().join(',')==='skipped,found'");
                awaitJs(web,"(document.querySelector('[data-section=training]').click(),true)");
                awaitJs(web,"!!document.querySelector('#diagnosticStart')");
                awaitJs(web,"(document.querySelector('#diagnosticStart').click(),studio.diagnostic && studio.index===2)");
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: diagnóstico, posição pulada, resposta legal e retomada após recarga.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("curriculum-philidor".equals(mode)) {
                if (!"br.com.lancecerto.restorecheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio do currículo.");
                }
                awaitJs(web,"(document.querySelector('[data-section=endings]').click(),"
                        + "!!document.querySelector('[data-study=philidor]'))");
                awaitJs(web,"(document.querySelector('[data-study=philidor]').click(),!!document.querySelector('#studioPhilidor'))");
                awaitJs(web,"(document.querySelector('#studioPhilidor').click(),studio.curriculum===PHILIDOR_ID && flip)");
                awaitJs(web,"(() => {for (let ply=0;ply<9;ply++) document.querySelector('#curriculumContinue').click();"
                        + "return g.history().at(-1)==='Rd1+' && g.in_check();})()");
                awaitJs(web,"(document.querySelector('#curriculumContinue').click(),studio.stage==='contrast')");
                awaitJs(web,"(document.querySelector('#curriculumContinue').click(),studio.stage==='practice')");
                awaitJs(web,"(tap('a5'),tap('a6'),studio.done && g.history()[0]==='Ra6')");
                awaitJs(web,"(document.querySelector('#curriculumContinue').click(),studio.stage==='transfer' && !flip)");
                awaitJs(web,"(tap('h3'),tap('h8'),window.philidorBeforeReload=true,studio.done && g.history()[0]==='Rh8')");
                runOnMainSync(web::reload);
                awaitJs(web,"window.philidorBeforeReload===undefined && typeof curriculumProgress==='function' &&"
                        + " curriculumProgress(PHILIDOR_ID).transfer===true && Number.isFinite(curriculumProgress(PHILIDOR_ID).due)");
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: Philidor, exemplo, prática, troca de cores e progresso após recarga.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("curriculum-square".equals(mode)) {
                if (!"br.com.lancecerto.historycheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio do currículo.");
                }
                awaitJs(web, "(document.querySelector('[data-section=curriculum]').click(),"
                        + "!!document.querySelector('[data-curriculum=pawn-square]'))");
                awaitJs(web, "(document.querySelector('[data-curriculum=pawn-square] [data-lesson-stage=example]').click(),"
                        + "!!document.querySelector('.curriculum-diagram') && g.turn()==='b')");
                awaitJs(web, "(() => {for (let i=0;i<5;i++) document.querySelector('#curriculumContinue').click();"
                        + "return g.history().join(' ')==='Ke4 c5 Kd5 c6 Kxc6' && g.insufficient_material();})()");
                awaitJs(web, "(document.querySelector('#curriculumContinue').click(),studio.stage==='contrast')");
                awaitJs(web, "(document.querySelector('#curriculumContinue').click(),studio.stage==='practice')");
                awaitJs(web, "(tap('g4'),tap('g5'),studio.done && g.history()[0]==='Kg5')");
                awaitJs(web, "(document.querySelector('#curriculumContinue').click(),studio.stage==='transfer')");
                awaitJs(web, "(tap('g7'),tap('h6'),studio.done && curriculumProgress(SQUARE_RULE_ID).transfer===true)");
                runOnMainSync(web::reload);
                awaitJs(web, "document.querySelector('#ttl')?.textContent===uiText('Aprender') &&"
                        + " curriculumProgress(SQUARE_RULE_ID).transfer===true &&"
                        + " Number.isFinite(curriculumProgress(SQUARE_RULE_ID).due)");
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: regra do quadrado, alternativa legal e progresso após recarga no pacote isolado.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("history-seed".equals(mode) || "history-migration".equals(mode)) {
                if (!"br.com.lancecerto.historycheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio do histórico.");
                }
                if ("history-seed".equals(mode)) {
                    awaitJs(web,"(() => {if (typeof historyReady!=='undefined') return false;"
                            + "const cleanup=indexedDB.deleteDatabase('lance-certo-history');"
                            + "cleanup.onsuccess=()=>{"
                            + "const games=[{m:'2p',r:'Empate',d:'12/12/2026',mv:['e4','e5'],fav:1,"
                            + "notes:{0:'Lição ♞'},ratingAfter:{me:1300,n:4},an:[{san:'e4'}]}];"
                            + "localStorage.setItem('lch',JSON.stringify(games));window.historySeeded=true;};return true;})()");
                    awaitJs(web,"window.historySeeded===true");
                    SystemClock.sleep(6000);
                    runOnMainSync(web::reload);
                    awaitJs(web,"typeof historyReady==='undefined' && typeof H!=='undefined' && H[0]?.notes?.[0]==='Lição ♞'");
                } else {
                    awaitJs(web,"typeof historyReady!=='undefined' && H.length===1 && H[0].fav===1"
                            + " && H[0].notes[0]==='Lição ♞' && RT.me===1300");
                    awaitJs(web,"((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()), !!document.querySelector('.history-item .st'))");
                    awaitJs(web,"H[0].an?.[0].san==='e4'");
                    awaitJs(web,"(() => {document.querySelector('.history-item .st').click();"
                            + "window.historyCommitChecked=false;historyWrites.then(async()=>{"
                            + "const stored=(await savedHistory()).entries[0].game;"
                            + "window.historyCommitChecked=stored.fav===0&&JSON.parse(localStorage.getItem('lch'))[0].fav===1;});"
                            + "return true;})()");
                    awaitJs(web,"window.historyCommitChecked===true");
                    runOnMainSync(web::reload);
                    awaitJs(web,"typeof historyReady!=='undefined' && H.length===1 && H[0].fav===0"
                            + " && H[0].notes[0]==='Lição ♞' && JSON.parse(localStorage.getItem('lch'))[0].fav===1");
                }
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: "+mode+" em armazenamento Android isolado.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("native-update-language".equals(mode)) {
                checkNativeUpdateLanguage(app,web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: diálogos nativos em inglês e espanhol, progresso com fluxo local e cancelamento.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("offline-language".equals(mode)) {
                checkOfflineLanguage(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: inglês e espanhol offline, partida local e preferência restaurada.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("localized-library".equals(mode)||"localized-endgames".equals(mode)||"localized-editor".equals(mode)
                    ||"localized-puzzles".equals(mode)||"localized-progress".equals(mode)||"localized-history".equals(mode)
                    ||"localized-openings".equals(mode)||"localized-arena".equals(mode)) {
                if ("localized-openings".equals(mode)||"localized-arena".equals(mode))
                    runOnMainSync(()->app.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
                checkLocalizedLearning(web);
                runOnMainSync(app::finish);
                String summary;
                switch (mode) {
                    case "localized-arena":
                        summary="Arena em inglês e espanhol, três tabuleiros, incrementos, Maia offline e resumo";
                        break;
                    case "localized-openings":
                        summary="filtros de abertura, repertórios, comentários, prática e prova em inglês e espanhol";
                        break;
                    case "localized-history":
                        summary="Histórico, cor, favorito e abertura da revisão em inglês e espanhol";
                        break;
                    case "localized-progress":
                        summary="plano, atividade semanal e estatísticas em inglês e espanhol";
                        break;
                    case "localized-puzzles":
                        summary="filtros, mate e revisão de puzzles sem alteração do rating em inglês e espanhol";
                        break;
                    case "localized-editor":
                        summary="editor, validação da FEN e captura en passant em inglês e espanhol";
                        break;
                    case "localized-endgames":
                        summary="enciclopédia, defesa de Philidor e mate alternativo em inglês e espanhol";
                        break;
                    default:
                        summary="capítulos, variantes e exercícios da Biblioteca em inglês e espanhol offline";
                }
                result.putString("stream","\nPASS: "+summary+".\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("lichess-broadcast".equals(mode)) {
                checkLichessBroadcast(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: transmissão Lichess, variante local e retorno à posição oficial.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("engine-idle".equals(mode)) {
                checkEngineIdle(app,web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: workers descarregados em segundo plano e retomados na mesma posição.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("engine-endurance".equals(mode)) {
                runOnMainSync(()->app.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
                Object metrics=checkEngineEndurance(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: sessão prolongada de Maia e Stockfish.\n"+metrics+"\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-social".equals(mode)) {
                checkHostedSocial(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: solicitação e convite recebidos via Realtime.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-simul".equals(mode)) {
                signInHosted(web);
                checkHostedSimultaneous(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: simultânea Supabase com dois convidados, relógios separados, avanço e retomada.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-sync".equals(mode)) {
                checkHostedSync(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: sincronização de preferências pela ponte Android, recuperação e dados locais preservados.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-sync-delta".equals(mode)) {
                if (!"br.com.lancecerto.synccheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote exclusivo para o ensaio de sincronização.");
                }
                checkHostedSyncDelta(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: ponte nativa, recebimento incremental, recuperação e envio incremental.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-sync-segments".equals(mode)) {
                if (!"br.com.lancecerto.synccheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote exclusivo para o ensaio de sincronização.");
                }
                checkHostedSyncSegments(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: envio e recebimento segmentados pela ponte nativa e recuperação local.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-queue".equals(mode)||"hosted-study".equals(mode)) {
                signInHosted(web);
                boolean queue="hosted-queue".equals(mode);
                if (queue) checkHostedQueue(web);
                else checkHostedStudy(web);
                runOnMainSync(app::finish);
                result.putString("stream",queue?"\nPASS: fila competitiva e partida via Realtime.\n":
                        "\nPASS: estudo, lance e anotação via Realtime.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("backup-pickers".equals(mode)) {
                checkBackupPickers(web);
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: seletores de exportação e restauração abertos e cancelados sem alterar dados.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("backup-gzip".equals(mode)) {
                if (!"br.com.lancecerto.historycheck".equals(getTargetContext().getPackageName())) {
                    throw new AssertionError("Use o pacote isolado para o ensaio de backup compactado.");
                }
                checkCompressedBackupRoundtrip(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: backup GZIP com 8.000 partidas, seletor e restauração no pacote isolado.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("backup-roundtrip".equals(mode)) {
                runOnMainSync(()->app.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
                checkBackupRoundtrip(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: backup gravado e restaurado pelo seletor Android, com dados locais preservados.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("collection-picker".equals(mode)) {
                runOnMainSync(()->app.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
                checkCollectionPicker(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: coleção instalada pelo seletor Android, reaberta e removida.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("talkback-board".equals(mode)) {
                checkTalkBackBoard(web);
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: foco e ativação pela árvore Android com TalkBack ativo, lance e tabuleiro invertido.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-match".equals(mode)||"hosted-realtime".equals(mode)) {
                boolean realtime="hosted-realtime".equals(mode);
                checkHostedMatch(web,realtime);
                runOnMainSync(app::finish);
                result.putString("stream",realtime
                        ? "\nPASS: WebSocket autorizado, bloqueio CSP, lance e resultado oficiais na WebView.\n"
                        : "\nPASS: login, sala, renovação da sessão, lances e resultado remotos na WebView.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-rematch".equals(mode)) {
                checkHostedRematch(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: revanche remota com cores alternadas, relógios reiniciados e nova partida.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-ranked-rematch".equals(mode)) {
                checkHostedRankedRematch(web);
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: revanche competitiva, cores e relógios, rating nas duas partidas.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("offline-match".equals(mode)) {
                checkOfflineMatch(web);
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: partida local da posição inicial ao xeque-mate.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("hosted-auth".equals(mode)) {
                awaitJs(web, "typeof window.LanceOnline==='object'");
                awaitJs(web, "(() => {"
                        + "window.lcHostedAuthStatus = 0;"
                        + "nativeOnlineExchange('/auth/v1/token?grant_type=password',"
                        + "JSON.stringify({email:'android-smoke-invalid@example.org',password:'invalid-smoke-login'}),"
                        + "new AbortController().signal).then(response => window.lcHostedAuthStatus=response.status);"
                        + "return true; })()");
                awaitJs(web, "window.lcHostedAuthStatus===400");
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: a ponte Android recebeu do Supabase a recusa do login descartável.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("historical-capablanca".equals(mode)) {
                String language=options.getString("language","");
                if (!language.isEmpty()&&!language.equals("en")&&!language.equals("es"))
                    throw new AssertionError("Idioma de teste inválido.");
                awaitJs(web,"(() => {window.lcLibraryCheck=Object.fromEntries(DATA_KEYS.map(key=>[key,localStorage.getItem(key)]));"
                        + "window.lcLibraryLanguage=typeof uiLanguage==='string'?uiLanguage:'pt-BR';return true;})()");
                try {
                    if (!language.isEmpty()) {
                        awaitJs(web,"((document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click()),tab==='config')");
                        awaitJs(web,"(() => {const choice=document.querySelector('[data-pref=language]');"
                                + "choice.value="+JSONObject.quote(language)+";choice.dispatchEvent(new Event('change'));"
                                + "document.querySelector('[data-t=aprender]').click();return uiLanguage===choice.value;})()");
                    }
                    awaitJs(web,"(document.querySelector('[data-section=masters]').click(),"
                            + " [...document.querySelectorAll('[data-master]')].find(button=>button.textContent.includes('Capablanca')).click(),"
                            + " master.game.id==='capablanca-tartakower-1924')");
                    awaitJs(web,"(document.querySelector('[data-chapter=\"68\"]').click(),"
                            + " master.index===68 && document.querySelectorAll('#ag polygon').length===2)");
                    if (!language.isEmpty())
                        awaitJs(web,"document.querySelector('.study-tools p span[lang='+uiLanguage+']')?.textContent.includes("
                                + (language.equals("en")?"'The arrows mark'":"'Las flechas marcan'")+")");
                    awaitJs(web,"(document.querySelector('[data-library-variation=\"1\"]').click(),master.index===103 && !!master.variant)");
                    for (int step=1;step<=8;step++) {
                        awaitJs(web,"(document.querySelector('#guidedNext').click(),master.variant.cursor==="+step+")");
                    }
                    awaitJs(web,"g.history().at(-1)==='Qxc7+'");
                    awaitJs(web,"(document.querySelector('#studyBranch').click(),"
                            + " g.fen()==='6k1/2R3P1/1pKP4/8/r7/8/8/8 b - - 0 52')");
                    awaitJs(web,"(() => {const game=master.game; persistChapter(game,{review:{step:-1,due:1}});"
                            + "document.querySelector('#backToLearnList').click();"
                            + "const theme=document.querySelector('#libraryTopic');theme.value='endgames';"
                            + "theme.dispatchEvent(new Event('change'));"
                            + "return document.querySelectorAll('[data-master]').length===1"
                            + " && dueLibraryGames().includes(game);})()");
                    awaitJs(web,"(document.querySelector('[data-master]').click(),"
                            + "document.querySelector('#libraryExercise').click(), master.index===68 && !!master.exercise)");
                    awaitJs(web,"(document.querySelector('[data-square=f3]').click(),"
                            + "document.querySelector('[data-square=g3]').click(),master.exercise.correct===true)");
                    awaitJs(web,"savedChapter(master.game).review.step===0 && savedChapter(master.game).review.due>Date.now()");
                } finally {
                    awaitJs(web,"(() => {for (const key of DATA_KEYS) {const raw=lcLibraryCheck[key];"
                            + "if (localStorage.getItem(key)===raw) continue;"
                            + "if (raw===null) localStorage.removeItem(key);else localStorage.setItem(key,raw);}"
                            + "window.LanceFiles?.setLanguage?.(lcLibraryLanguage);return true;})()");
                }
                runOnMainSync(app::finish);
                result.putString("stream","\nPASS: capítulo de Capablanca, variante, filtro temático e agendamento de revisão.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("historical-game".equals(mode)) {
                awaitJs(web, "(() => {"
                        + "window.lcGameCheck={history:JSON.stringify(H),rating:localStorage.getItem('lcr')};"
                        + "document.querySelector('[data-section=masters]').click();"
                        + "document.querySelector('[data-master=\"0\"]').click();"
                        + "const jump=document.querySelector('#masterJump'); jump.value='29';"
                        + "jump.dispatchEvent(new Event('change')); document.querySelector('[data-step=next]').click();"
                        + "return master.index===30; })()");
                awaitJs(web, "(document.querySelector('#libraryPlay').click(), matchOpen && mode==='historical')");
                awaitJs(web, "(tap('b3'), tap('b8'), g.history().includes('Qb8+'))");
                awaitJs(web, "!lock && g.history().at(-1)==='Nxb8' && BS.engine==='Maia-3 5M'");
                awaitJs(web, "(tap('d1'), tap('d8'), g.in_checkmate() && outcome?.w==='w')");
                awaitJs(web, "JSON.stringify(H)===window.lcGameCheck.history && "
                        + "localStorage.getItem('lcr')===window.lcGameCheck.rating");
                awaitJs(web, "(document.querySelector('#returnLibrary').click(), master?.index===30 && !g.in_checkmate())");
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: treino histórico concluído contra Maia, mate e retorno à biblioteca.\n");
                finish(Activity.RESULT_OK,result);
                return;
            }
            if ("assets".equals(mode)) {
                awaitJs(web, "(() => { window.lcAssetsOK = false; Promise.all(["
                    + "fetch('./core/engines.js').then(r => r.ok && r.headers.get('content-type').includes('javascript')),"
                    + "fetch('./runtime/stockfish-19-lite-single.wasm').then(r => r.ok && r.headers.get('content-type').includes('application/wasm')),"
                    + "fetch('./raw/nunito-latin.woff2').then(r => r.ok && r.headers.get('content-type').includes('font/woff2')),"
                    + "document.fonts.load('700 16px Nunito','Ação, jaque, niño').then(fonts=>fonts.length===1),"
                    + "document.fonts.load('16px \"Lance Chess Pieces\"','♚♛♜♝♞♟').then(fonts=>fonts.length===1)"
                    + "]).then(items => window.lcAssetsOK = items.every(Boolean)); return true; })()");
                awaitJs(web, "window.lcAssetsOK === true");
                runOnMainSync(app::finish);
                result.putString("stream", "\nPASS: tabuleiro, origem local, fontes, JavaScript e WASM do APK.\n");
                finish(Activity.RESULT_OK, result);
                return;
            }
            if ("seed".equals(mode)) {
                awaitJs(web, "localStorage.setItem('lcTestUpdate','saved') === undefined");
            } else if ("verify".equals(mode)) {
                awaitJs(web, "localStorage.getItem('lcTestUpdate') === 'saved'");
                awaitJs(web, "localStorage.removeItem('lcTestUpdate') === undefined");
            }
            awaitJs(web, "new Chess().moves().length === 20");
            awaitJs(web, "(document.querySelector('#quickPlay').click(), matchOpen)");
            awaitJs(web, "!lock && g.turn() === BS.c");
            awaitJs(web, "(() => {"
                    + "const move = g.moves({verbose:true}).find(m => m.san === (BS.c === 'w' ? 'e4' : 'e5'))"
                    + "||g.moves({verbose:true})[0]; tap(move.from); tap(move.to); return true; })()");
            awaitJs(web, "!lock && g.history().length >= 2 && g.turn() === BS.c");
            awaitJs(web, "BS.engine === 'Maia-3 5M'");
            awaitJs(web, "(() => { evalFen(new Chess().fen()).then(result => window.lcStockfishTest = result?.source); return true; })()");
            awaitJs(web, "window.lcStockfishTest === 'Stockfish 19 Lite'");
            runOnMainSync(app::onBackPressed);
            awaitJs(web, "document.querySelector('#leaveDialog').open");
            runOnMainSync(app::finish);
            result.putString("stream", "\nPASS: inicialização, HTML local, bot e botão Voltar.\n");
            finish(Activity.RESULT_OK, result);
        } catch (Throwable error) {
            result.putString("stream", "\nFAIL: " + error + "\n");
            finish(Activity.RESULT_CANCELED, result);
        }
    }

    private void checkLichessBroadcast(WebView web) throws InterruptedException {
        awaitJs(web,"((document.querySelector('#appNav [data-t=jogar]').click(),document.querySelector('#playOpenLive').click()),tab==='broadcast')");
        awaitJs(web,"broadcast.tours.some(tour=>tour.kind==='Encerrados') && !broadcast.loading");
        awaitJs(web,"(() => {const tour=broadcast.tours.find(item=>item.kind==='Encerrados');"
                + "[...document.querySelectorAll('[data-live-tour]')].find(button=>button.dataset.liveTour===tour.id).click();return true;})()");
        awaitJs(web,"!broadcast.loading && broadcast.tour?.rounds?.some(round=>round.finished)");
        awaitJs(web,"(() => {const round=[...broadcast.tour.rounds].reverse().find(item=>item.finished);"
                + "[...document.querySelectorAll('[data-live-round]')].find(button=>button.dataset.liveRound===round.id).click();return true;})()");
        awaitJs(web,"!broadcast.loading && broadcast.games.some(game=>game.moves.length>1)");
        awaitJs(web,"(() => {const game=broadcast.games.find(item=>item.moves.length>1);"
                + "[...document.querySelectorAll('[data-live-game]')].find(button=>button.dataset.liveGame===game.id).click();"
                + "window.lcLiveOfficial={fen:g.fen(),index:broadcast.index};return true;})()");
        awaitJs(web,"(() => {const moves=document.querySelector('#liveMoves');moves.value='0';"
                + "moves.dispatchEvent(new Event('change'));return broadcast.index===0&&lcLiveOfficial.index>0;})()");
        awaitJs(web,"(document.querySelector('#liveBranch').click(),!!broadcast.branch)");
        awaitJs(web,"(() => {const move=g.moves({verbose:true})[0];if (!move) return false;"
                + "submitMove(move);return true;})()");
        awaitJs(web,"(document.querySelector('#liveEval').click(),true)");
        awaitJs(web,"!broadcast.analysis && broadcast.evaluation?.source==='Stockfish 19 Lite'");
        awaitJs(web,"(document.querySelector('#liveReturn').click(),"
                + "!broadcast.branch && g.fen()===lcLiveOfficial.fen && broadcast.index===lcLiveOfficial.index)");
    }

    private void checkEngineIdle(Activity app,WebView web) throws Exception {
        awaitJs(web,"(() => {window.lcIdle={saved:JSON.stringify(DATA_KEYS.map(key=>localStorage.getItem(key))),"
                + "ready:false};document.querySelector('[data-t=jogar]').click();"
                + "return !!document.querySelector('#playSetup [data-m=fixed]');})()");
        openFixedGame(web);
        playEngineIdleTurn(web);
        awaitJs(web,"(() => {lcIdle.fen=g.fen();evalFen(lcIdle.fen,'rapid')"
                + ".then(analysis=>lcIdle.ready=analysis?.source==='Stockfish 19 Lite');return true;})()");
        awaitJs(web,"lcIdle.ready && !!maia.worker && !!stockfish.worker");
        runOnMainSync(()->{
            if (!app.moveTaskToBack(true)) throw new AssertionError("O Android não colocou o app em segundo plano.");
        });
        try {
            awaitJs(web,"!maia.worker && !stockfish.worker");
            runOnMainSync(()->{
                if (app.hasWindowFocus()) throw new AssertionError("O app saiu do segundo plano durante a medição.");
            });
        } finally {
            UiAutomation ui=getUiAutomation(UiAutomation.FLAG_DONT_SUPPRESS_ACCESSIBILITY_SERVICES);
            try (InputStream output=new ParcelFileDescriptor.AutoCloseInputStream(ui.executeShellCommand(
                    "am start -W -f 0x30000000 -n br.com.lancecerto.aprender/br.com.lancecerto.app.MainActivity"))) {
                byte[] buffer=new byte[512];
                while (output.read(buffer)!=-1) {}
            }
        }
        awaitJs(web,"!document.hidden && g.fen()===lcIdle.fen && "
                + "JSON.stringify(DATA_KEYS.map(key=>localStorage.getItem(key)))===lcIdle.saved");
        playEngineIdleTurn(web);
        awaitJs(web,"(() => {lcIdle.ready=false;"
                + "evalFen(g.fen(),'rapid').then(analysis=>lcIdle.ready=analysis?.source==='Stockfish 19 Lite');return true;})()");
        awaitJs(web,"lcIdle.ready && !!maia.worker && !!stockfish.worker");
        awaitJs(web,"JSON.stringify(DATA_KEYS.map(key=>localStorage.getItem(key)))===lcIdle.saved");
    }

    private void playEngineIdleTurn(WebView web) throws InterruptedException {
        awaitJs(web,"(() => {lcIdle.ply=g.history().length;"
                + "const move=g.moves({verbose:true})[0];tap(move.from);tap(move.to);return true;})()");
        awaitJs(web,"!lock && g.history().length===lcIdle.ply+2 && BS.engine==='Maia-3 5M'");
    }

    private Object checkEngineEndurance(WebView web) throws Exception {
        awaitJs(web,"(() => {"
                + "window.lcEndurance={saved:JSON.stringify(DATA_KEYS.map(key=>localStorage.getItem(key))),"
                + "profile:prefs.performance,maia:[],searches:{light:[],balanced:[],maximum:[]}};"
                + "document.querySelector('[data-t=jogar]').click();"
                + "return !!document.querySelector('#playSetup [data-m=fixed]');})()");
        openFixedGame(web);
        for (int index=0;index<24;index++) {
            awaitJs(web,"!lock");
            if ("true".equals(readJs(web,"Boolean(outcome)"))) {
                awaitJs(web,"(document.querySelector('#newOptions').click(), !!document.querySelector('#playSetup [data-m=fixed]'))");
                openFixedGame(web);
            }
            String profile=new String[]{"light","balanced","maximum"}[index/8];
            String level=index%2==0?"rapid":"deep";
            awaitJs(web,"(() => {const test=lcEndurance;test.result=null;"
                    + "prefs.performance='"+profile+"';const started=performance.now();"
                    + "const fen=g.fen();evalFen(fen,'"+level+"').then(found=>{"
                    + "if (found?.source!=='Stockfish 19 Lite'||!new Chess(fen).moves({verbose:true})"
                    + ".some(move=>moveCode(move)===found.best)) {test.result=false;return;}"
                    + "test.searches."+profile+".push({level:'"+level+"',ms:Math.round(performance.now()-started),"
                    + "provisional:found.provisional});test.result=true;});return true;})()");
            awaitJs(web,"lcEndurance.result===true");
            awaitJs(web,"(() => {const test=lcEndurance;test.ply=g.history().length;"
                    + "const moves=g.moves({verbose:true});"
                    + "const move=moves["+index+"%moves.length];"
                    + "if (!move) return false;"
                    + "test.started=performance.now();tap(move.from);tap(move.to);"
                    + "if (move.promotion) document.querySelector('#promotion [data-piece='+move.promotion+']')?.click();"
                    + "return true;})()");
            awaitJs(web,"!lock && (g.history().length===lcEndurance.ply+2 && BS.engine==='Maia-3 5M'||"
                    + "g.history().length===lcEndurance.ply+1 && Boolean(outcome))");
            awaitJs(web,"(() => {if (g.history().length===lcEndurance.ply+2)"
                    + "lcEndurance.maia.push(Math.round(performance.now()-lcEndurance.started));return true;})()");
            SystemClock.sleep(4500);
        }
        awaitJs(web,"(() => {const test=lcEndurance;prefs.performance=test.profile;"
                + "return test.maia.length>=20 && Object.values(test.searches).every(values=>values.length===8) && "
                + "JSON.stringify(DATA_KEYS.map(key=>localStorage.getItem(key)))===test.saved;})()");
        return new JSONObject(readJs(web,"({maia:lcEndurance.maia,stockfish:lcEndurance.searches})"));
    }

    private void openFixedGame(WebView web) throws InterruptedException {
        awaitJs(web,"(document.querySelector('#playSetup [data-m=fixed]').click(), !!document.querySelector('[data-level=eva]'))");
        awaitJs(web,"(document.querySelector('[data-level=eva]').click(), !!document.querySelector('[data-group=\"4\"]'))");
        awaitJs(web,"(document.querySelector('[data-group=\"4\"]').click(), matchOpen && mode==='fixed')");
        awaitJs(web,"(gameSaved=true, !lock && g.turn()===BS.c)");
    }

    private void checkCalculationAndPremove(WebView web) throws InterruptedException {
        awaitJs(web, "(() => {window.lcCalculationProgress={};"
                + "const read=curriculumProgress;"
                + "curriculumProgress=id=>id===MATE_CALCULATION_ID?lcCalculationProgress:read(id);"
                + "saveCurriculumProgress=(id,value)=>{if(id===MATE_CALCULATION_ID) window.lcCalculationProgress=value;};"
                + "document.querySelector('[data-section=curriculum]').click();"
                + "return !!document.querySelector('[data-curriculum=mate-two-calculation]');})()");
        awaitJs(web, "(() => {document.querySelector('[data-curriculum=mate-two-calculation] button').click();"
                + "for(let i=0;i<5;i++) document.querySelector('#curriculumContinue').click();"
                + "return studio.stage==='practice';})()");
        awaitJs(web, "(tap('g2'),tap('b2'),g.history().join()==='Qb2,Ka8')");
        awaitJs(web, "(tap('f1'),tap('a1'),g.in_checkmate() && studio.nextDefense && !lcCalculationProgress.practiceAt)");
        awaitJs(web, "(document.querySelector('#curriculumContinue').click(),g.history().join()==='Qb2,Ka6')");
        awaitJs(web, "(tap('f1'),tap('a1'),g.in_checkmate() && Number.isFinite(lcCalculationProgress.practiceAt))");
        awaitJs(web, "(() => {prefs.premove='on';prefs.botDelay='1000';"
                + "selectTab('jogar');mode='bot';timeChoice=[10,0];newGame(null,new Chess());"
                + "gameSaved=true;return clock.left.w===900000;})()");
        awaitJs(web, "(tap('e2'),tap('e4'),tap('g1'),tap('f3'),premove?.to==='f3' && clock.side===null)");
        awaitJs(web, "g.history().slice(0,3)[2]==='Nf3' && BS.engine==='Maia-3 5M' && !premove",
                "Maia local respondeu e o lance antecipado legal foi executado");
        awaitJs(web, "!lock && clock.side==='w'");
    }

    private void checkPersonalCalculation(WebView web) throws InterruptedException {
        awaitJs(web, "(() => {window.lcVisualizationProgress={};"
                + "saveCurriculumProgress=(id,value)=>{if(id===MATE_CALCULATION_ID) window.lcVisualizationProgress=value;};"
                + "document.querySelector('[data-section=curriculum]').click();return true;})()");
        awaitJs(web, "(() => {document.querySelector('[data-curriculum=mate-two-calculation] [data-lesson-stage=visualize]').click();"
                + "window.lcInitialCalculationFen=g.fen(); tap('d7');tap('g7');"
                + "return studio.stage==='visualize' && g.history().length===0;})()");
        awaitJs(web, "(() => {const form=document.querySelector('#mateVisualization');"
                + "form.elements.first.value='d7g7';form.elements.lines.value='h5h6 c2g6';"
                + "form.requestSubmit();return lcVisualizationProgress.visualization?.firstCorrect===false;})()");
        awaitJs(web, "(() => {const form=document.querySelector('#mateVisualization');"
                + "form.elements.lines.value='h5h6 c2g6\\nh5h4 c2h2';form.requestSubmit();"
                + "return Number.isFinite(lcVisualizationProgress.visualization?.solvedAt)"
                + " && g.fen()===lcInitialCalculationFen;})()");

        awaitJs(web, "(() => {window.lcSyntheticMate={m:'2p',variant:'pgn',mine:'w',r:'Empate',d:'Ensaio',"
                + "initialFen:'6Q1/8/8/8/8/8/3K4/5k2 w - - 0 1',mv:['Qg3'],analysisLevel:'full'};"
                + "const update=updateHistoryGame;"
                + "updateHistoryGame=(game,changes,...args)=>game===lcSyntheticMate?"
                + "Promise.resolve(Object.assign(game,changes)):update(game,changes,...args);"
                + "H.unshift(lcSyntheticMate);openHistoryGame(lcSyntheticMate);"
                + "document.querySelector('#engineReview').click();document.querySelector('#runAnalysis').click();return true;})()");
        awaitJs(web, "R.an?.[0]?.source===STOCKFISH_SOURCE && !R.loading","Análise real da posição de cálculo");
        awaitJs(web, "(go(1),Boolean(document.querySelector('#reviewMateCalculation')))",
                "A análise oferece exercício para a oportunidade confirmada");
        awaitJs(web, "(document.querySelector('#reviewMateCalculation').click(),g.fen()===lcSyntheticMate.initialFen)");
        awaitJs(web, "(tap('g8'),tap('g3'),g.history().length===0 && Object.keys(lcSyntheticMate.mateAttempts).length===1)");
        awaitJs(web, "(tap('d2'),tap('e3'),g.history().join()==='Ke3,Ke1')");
        awaitJs(web, "(tap('g8'),tap('g1'),g.in_checkmate() && Object.values(lcSyntheticMate.mateAttempts).some(a=>a.correct))");
        awaitJs(web, "(document.querySelector('#curriculumReturn').click(),tab==='rev' && R.idx===1 && g.in_stalemate())");
    }

    private void checkTutorFollowUp(WebView web) throws InterruptedException {
        awaitJs(web,"(() => {window.lcBeta68Game={m:'2p',variant:'2p',mine:'b',r:'Pretas venceram',d:'Ensaio',"
                + "mv:['f3','e5','g4','Nc6','h3','Qh4#'],analysisLevel:'full'};"
                + "const progress=new Map([[DIAGNOSTIC_ID,{answers:DIAGNOSTIC_TASKS.map(()=> 'found')}]]);"
                + "curriculumProgress=id=>progress.get(id)??{};saveCurriculumProgress=(id,value)=>progress.set(id,value);"
                + "loadTrainingGames=async()=>[lcBeta68Game];"
                + "const update=updateHistoryGame;updateHistoryGame=(game,changes,...args)=>game===lcBeta68Game?"
                + "Promise.resolve(Object.assign(game,changes)):update(game,changes,...args);"
                + "let notes=[];const read=readSaved,write=writeSaved;"
                + "readSaved=(key,fallback)=>key===NOTEBOOK_KEY?notes:read(key,fallback);"
                + "writeSaved=(key,value)=>{if(key===NOTEBOOK_KEY)notes=value;else write(key,value);};"
                + "openHistoryGame(lcBeta68Game);document.querySelector('#engineReview').click();"
                + "document.querySelector('#runAnalysis').click();return true;})()");
        awaitJs(web,"R.an?.[3]?.theme==='missed' && !R.an[3].provisional && !R.loading",
                "Stockfish confirmou mate em um perdido");
        awaitJs(web,"(selectTab('aprender'),openLearn('training'),true)");
        awaitJs(web,"Boolean(document.querySelector('#diagnosticFollowUp'))");
        awaitJs(web,"(document.querySelector('#diagnosticObserve').click(),tab==='rev' && R.idx===4)");
        awaitJs(web,"(selectTab('aprender'),openLearn('training'),true)");
        awaitJs(web,"Boolean(document.querySelector('#diagnosticFollowUp'))");
        awaitJs(web,"(document.querySelector('#diagnosticFollowUp').click(),studio?.probe==='mate-in-one')");
        awaitJs(web,"(tap('g6'),tap('g7'),g.in_checkmate() && diagnosticProbeAnswer('mate-in-one')==='found')");
        awaitJs(web,"(document.querySelector('#diagnosticNext').click(),!studio && learnSection==='training')");
        awaitJs(web,"(openLearn('notebook'),document.querySelector('#notebookNew').click(),true)");
        awaitJs(web,"(() => {const form=document.querySelector('dialog[open] form');form.elements.title.value='Dúvida de ensaio';"
                + "form.elements.question.value='Qual é o plano?';form.requestSubmit();return notebookItems().length===1;})()");
        awaitJs(web,"(openLearn('training'),true)");
        awaitJs(web,"Boolean(document.querySelector('#trainingNotebookQuestions li button'))");
        awaitJs(web,"(document.querySelector('#trainingNotebookQuestions li button').click(),studio?.notebook?.title==='Dúvida de ensaio')");
        awaitJs(web,"(document.querySelector('#notebookAnalyze').click(),true)");
        awaitJs(web,"Boolean(studio?.notebookAnalysis?.text)","Análise da dúvida pelo Stockfish");
        awaitJs(web,"(document.querySelector('#notebookQuestionToggle').click(),Boolean(notebookItems()[0].resolvedAt))");
        awaitJs(web,"(document.querySelector('#studioBack').click(),learnSection==='training' && !studio)");
        awaitJs(web,"Boolean(document.querySelector('#trainingDetails')) && !document.querySelector('#trainingNotebookQuestions')");
    }

    private String readJs(WebView web,String script) throws InterruptedException {
        CountDownLatch ready=new CountDownLatch(1);
        AtomicReference<String> result=new AtomicReference<>();
        runOnMainSync(()->web.evaluateJavascript(script,value->{result.set(value);ready.countDown();}));
        if (!ready.await(5,TimeUnit.SECONDS)) throw new AssertionError("A WebView não retornou a medida.");
        return result.get();
    }

    private void checkBackupPickers(WebView web) throws Exception {
        UiAutomation ui=getUiAutomation(UiAutomation.FLAG_DONT_SUPPRESS_ACCESSIBILITY_SERVICES);
        awaitJs(web, "(() => {"
                + "window.lcSavedCheck=JSON.stringify(DATA_KEYS.map(key=>localStorage.getItem(key)));"
                + "(document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click());return tab==='config';})()");
        for (String id:new String[]{"backupExport","backupOpen"}) {
            awaitJs(web, "(() => {const button=document.getElementById("+JSONObject.quote(id)+");"
                    + "button.scrollIntoView({block:'center',behavior:'instant'});return true;})()");
            touch(ui,viewportTarget(web,"#"+id));
            awaitDocumentPicker(ui);
            dismissDocumentPicker(ui);
            awaitJs(web, "document.hasFocus() && tab==='config' && "
                    + "JSON.stringify(DATA_KEYS.map(key=>localStorage.getItem(key)))===window.lcSavedCheck");
            if ("backupExport".equals(id))
                awaitJs(web,"document.querySelector('#fileStatus')?.textContent===uiText('Exportação cancelada.')");
        }
    }

    private void checkBackupRoundtrip(WebView web) throws Exception {
        String file=options.getString("file","");
        if (!file.matches("LC-Backup-Teste-[0-9a-f]{16}\\.json"))
            throw new AssertionError("Forneça um nome de arquivo descartável.");
        UiAutomation ui=getUiAutomation(UiAutomation.FLAG_DONT_SUPPRESS_ACCESSIBILITY_SERVICES);
        AccessibilityServiceInfo service=ui.getServiceInfo();
        service.flags|=AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS;
        ui.setServiceInfo(service);
        String storageKey="lcAndroidBackupProbe";
        String stored="JSON.parse(sessionStorage.getItem('"+storageKey+"'))";
        awaitJs(web,"(() => {if ("+stored+") return false;"
                + "const raw=Object.fromEntries(DATA_KEYS.map(key=>[key,localStorage.getItem(key)]));"
                + "const values=Object.fromEntries(DATA_KEYS.map(key=>[key,readSaved(key,null)]));"
                + "const expected=validateBackup(backupEnvelope(values));"
                + "sessionStorage.setItem('"+storageKey+"',JSON.stringify({raw,expected}));"
                + "(document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click());return tab==='config';})()",
                "Cópia local recuperável antes de abrir o seletor");
        try {
            openBackupPicker(web,ui,"backupExport");
            chooseDownloads(ui);
            AccessibilityNodeInfo name=awaitPickerNode(ui,node->node.isEditable(),"nome do documento");
            Bundle replacement=new Bundle();
            replacement.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE,file);
            if (!name.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT,replacement))
                throw new AssertionError("O seletor recusou o nome do arquivo descartável.");
            clickPickerNode(awaitPickerNode(ui,node->"android:id/button1".equals(node.getViewIdResourceName())
                    && "android.widget.Button".contentEquals(node.getClassName()) && node.isEnabled(),"Salvar"));
            awaitJs(web,"document.hasFocus() && tab==='config'"
                    + " && document.querySelector('#fileStatus')?.textContent===uiText('Arquivo salvo.')");
            String temporaryName="Teste "+file.substring(16,32);
            awaitJs(web,"(() => {writeSaved('lcPrefs',{...readSaved('lcPrefs',{}),botName:"+JSONObject.quote(temporaryName)+"});"
                    + "return localStorage.getItem('lcPrefs')!=="+stored+".raw.lcPrefs;})()");
            openBackupPicker(web,ui,"backupOpen");
            chooseDownloads(ui);
            clickPickerNode(awaitPickerNode(ui,node->textIs(node,file),"arquivo descartável"));
            awaitJs(web,"!!document.querySelector('dialog[open] button[value=restore]')");
            awaitJs(web,"(document.querySelector('dialog[open] button[value=restore]').click(),true)");
            awaitJs(web,"tab==='aprender' && !document.querySelector('dialog[open]') && DATA_KEYS.every(key=>"
                    + "sameSync(readSaved(key,null),"+stored+".expected[key]))");
        } finally {
            awaitJs(web,"(() => {const probe="+stored+";if (!probe) return true;"
                    + "for (const [key,value] of Object.entries(probe.raw)) {"
                    + "if (localStorage.getItem(key)===value) continue;"
                    + "if (value===null) localStorage.removeItem(key);else localStorage.setItem(key,value);}"
                    + "const restored=Object.entries(probe.raw).every(([key,value])=>localStorage.getItem(key)===value);"
                    + "if (restored) sessionStorage.removeItem('"+storageKey+"');return restored;})()");
        }
    }

    private void openBackupPicker(WebView web,UiAutomation ui,String id) throws Exception {
        awaitJs(web,"(document.getElementById("+JSONObject.quote(id)+")"
                + ".scrollIntoView({block:'center',behavior:'instant'}),true)");
        touch(ui,viewportTarget(web,"#"+id));
        awaitDocumentPicker(ui);
    }

    private void checkCompressedBackupRoundtrip(WebView web) throws Exception {
        String file=options.getString("file","");
        if (!file.matches("LC-Backup-Teste-[0-9a-f]{16}\\.json\\.gz"))
            throw new AssertionError("Forneça um nome de arquivo de teste .json.gz.");
        UiAutomation ui=getUiAutomation(UiAutomation.FLAG_DONT_SUPPRESS_ACCESSIBILITY_SERVICES);
        AccessibilityServiceInfo service=ui.getServiceInfo();
        service.flags|=AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS;
        ui.setServiceInfo(service);
        awaitJs(web,"(() => {savedHistory().then(async({revision})=>{"
                + "const games=Array.from({length:8000},(_,index)=>({m:'2p',r:'Empate',d:'Teste',"
                + "mv:['e4','e5'],fav:index===0?1:0,notes:{0:'Posição '+index+' — '+'♞ação '.repeat(72)}}));"
                + "await historyStore.replace(games,revision);window.gzipReady=true;});return true;})()");
        awaitJs(web,"window.gzipReady===true");
        awaitJs(web,"((document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click()),tab==='config')");
        openBackupPicker(web,ui,"backupExport");
        chooseDownloads(ui);
        AccessibilityNodeInfo name=awaitPickerNode(ui,node->node.isEditable(),"nome do documento");
        String automatic=String.valueOf(name.getText());
        if (!automatic.endsWith(".json.gz")) throw new AssertionError("O seletor não recebeu a extensão .json.gz.");
        Bundle replacement=new Bundle();
        replacement.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE,file);
        if (!name.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT,replacement))
            throw new AssertionError("O seletor recusou o nome do arquivo descartável.");
        clickPickerNode(awaitPickerNode(ui,node->"android:id/button1".equals(node.getViewIdResourceName())
                && "android.widget.Button".contentEquals(node.getClassName()) && node.isEnabled(),"Salvar"));
        awaitJs(web,"document.querySelector('#fileStatus')?.textContent===uiText('Arquivo salvo.')");
        awaitJs(web,"(() => {savedHistory().then(async({revision})=>{"
                + "await historyStore.replace([],revision);window.gzipHistoryEmpty=true;});return true;})()");
        awaitJs(web,"window.gzipHistoryEmpty===true");
        openBackupPicker(web,ui,"backupOpen");
        chooseDownloads(ui);
        clickPickerNode(awaitPickerNode(ui,node->textIs(node,file),"backup GZIP descartável"));
        awaitJs(web,"!!document.querySelector('dialog[open] button[value=restore]')");
        awaitJs(web,"(document.querySelector('dialog[open] button[value=restore]').click(),true)");
        awaitJs(web,"tab==='aprender' && H.length===8000 && H[0].fav===1 && H.at(-1).notes[0].startsWith('Posição 7999 — ♞ação')");
    }

    private void checkCollectionPicker(WebView web) throws Exception {
        String file=options.getString("file","");
        if (!file.matches("LC-Colecao-Teste-[0-9a-f]{16}\\.json"))
            throw new AssertionError("Forneça um nome de arquivo descartável.");
        UiAutomation ui=getUiAutomation(UiAutomation.FLAG_DONT_SUPPRESS_ACCESSIBILITY_SERVICES);
        AccessibilityServiceInfo service=ui.getServiceInfo();
        service.flags|=AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS;
        ui.setServiceInfo(service);
        String id="xadrez-classico-v1";
        String key=JSONObject.quote("lcCollection:"+id);
        String gameId=JSONObject.quote(id+"/reti-tartakower-1910");
        String card="[data-collection="+id+"]";
        String entry="document.querySelector("+JSONObject.quote(card)+")";
        String install=card+" [data-collection-action=import]";
        String openCenter="(document.querySelector('[data-t=aprender]').click(),"
                + "document.querySelector('[data-section=collections]').click(),!!document.querySelector('#collectionList'))";
        String backupKeys="JSON.stringify(DATA_KEYS.map(key=>localStorage.getItem(key)))";
        String snapshot=readJs(web,backupKeys);
        String savedLibrary=readJs(web,"localStorage.getItem('lcLibrary')");
        if (!"null".equals(readJs(web,"localStorage.getItem("+key+")")))
            throw new AssertionError("A coleção já está instalada. Preserve a cópia existente.");
        try {
            awaitJs(web,openCenter);
            awaitJs(web,"document.querySelector('#learnMenu').lang===uiLanguage && "
                    + "document.querySelector("+JSONObject.quote(install)+").textContent===uiText('Instalar arquivo')");
            awaitJs(web,"(document.querySelector("+JSONObject.quote(install)+")"
                    + ".scrollIntoView({block:'center',behavior:'instant'}),true)");
            touch(ui,viewportTarget(web,install));
            awaitDocumentPicker(ui);
            chooseDownloads(ui);
            clickPickerNode(awaitPickerNode(ui,node->textIs(node,file),"coleção de teste"));
            awaitJs(web,"!!"+entry+"?.querySelector('[data-collection-action=open]') && localStorage.getItem("+key+")!==null");
            awaitJs(web,"document.querySelector('#collectionNotice').textContent==="
                    + "uiText('{collection} instalada e verificada.',{collection:uiText(COLLECTION_CATALOG.find(item=>item.id==="
                    + JSONObject.quote(id)+").title)})");

            awaitJs(web,"(window.lcCollectionBeforeReload=true,true)");
            runOnMainSync(web::reload);
            awaitJs(web,"!window.lcCollectionBeforeReload && document.readyState==='complete'"
                    + " && installedCollections.has("+JSONObject.quote(id)+")");
            awaitJs(web,openCenter);
            awaitJs(web,"("+entry+".querySelector('[data-collection-action=open]').click(), learnSection==='masters')");
            awaitJs(web,"([...document.querySelectorAll('[data-master]')].find(button=>button.textContent.includes('Réti')).click(),"
                    + "master.game.id==="+gameId+")");
            String readingProgress=readJs(web,"localStorage.getItem('lcLibrary')");
            awaitJs(web,openCenter);
            awaitJs(web,"("+entry+".querySelector('[data-collection-action=remove]').click(), localStorage.getItem("+key+")===null)");
            if (!readingProgress.equals(readJs(web,"localStorage.getItem('lcLibrary')")))
                throw new AssertionError("A remoção da coleção alterou o progresso de leitura.");
        } finally {
            awaitJs(web,"(() => {localStorage.removeItem("+key+");installedCollections.delete("+JSONObject.quote(id)+");"
                    + "const library="+savedLibrary+";if (library===null) localStorage.removeItem('lcLibrary');"
                    + "else localStorage.setItem('lcLibrary',library);return true;})()", "Limpeza da coleção de teste");
        }
        if (!snapshot.equals(readJs(web,backupKeys))) throw new AssertionError("Os dados locais de uso divergiram.");
    }

    private void chooseDownloads(UiAutomation ui) {
        AccessibilityNodeInfo toolbar=awaitPickerNode(ui,node->String.valueOf(node.getViewIdResourceName())
                .endsWith(":id/toolbar"),"barra do seletor");
        Predicate<AccessibilityNodeInfo> downloads=node->textIs(node,"Downloads","Transferências");
        if (searchNode(toolbar,downloads)!=null) return;
        AccessibilityNodeInfo roots=searchNode(toolbar,node->node.isClickable()
                && "android.widget.ImageButton".contentEquals(String.valueOf(node.getClassName())));
        if (roots==null) throw new AssertionError("A navegação do seletor está indisponível.");
        clickPickerNode(roots);
        clickPickerNode(awaitPickerNode(ui,downloads,"Downloads"));
    }

    private static boolean textIs(AccessibilityNodeInfo node,String... labels) {
        for (String label:labels) {
            if (label.contentEquals(String.valueOf(node.getText()))
                    || label.contentEquals(String.valueOf(node.getContentDescription()))) return true;
        }
        return false;
    }

    private AccessibilityNodeInfo awaitPickerNode(UiAutomation ui,Predicate<AccessibilityNodeInfo> predicate,String label) {
        long deadline=SystemClock.uptimeMillis()+12000;
        do {
            AccessibilityNodeInfo match=searchNode(ui.getRootInActiveWindow(),predicate);
            if (match!=null) return match;
            SystemClock.sleep(200);
        } while (SystemClock.uptimeMillis()<deadline);
        throw new AssertionError("Controle do seletor ausente: "+label);
    }

    private AccessibilityNodeInfo searchNode(AccessibilityNodeInfo node,Predicate<AccessibilityNodeInfo> predicate) {
        if (node==null) return null;
        if (node.isVisibleToUser()&&predicate.test(node)) return node;
        for (int i=0;i<node.getChildCount();i++) {
            AccessibilityNodeInfo match=searchNode(node.getChild(i),predicate);
            if (match!=null) return match;
        }
        return null;
    }

    private void clickPickerNode(AccessibilityNodeInfo node) {
        for (AccessibilityNodeInfo target=node;target!=null;target=target.getParent()) {
            if (target.isClickable()&&target.performAction(AccessibilityNodeInfo.ACTION_CLICK)) return;
        }
        throw new AssertionError("O seletor recusou a ação.");
    }

    private Rect viewportTarget(WebView web,String selector) throws Exception {
        CountDownLatch ready=new CountDownLatch(1);
        AtomicReference<String> result=new AtomicReference<>();
        int[] offset=new int[2];
        runOnMainSync(()->{
            web.getLocationOnScreen(offset);
            web.evaluateJavascript("(() => {const target=document.querySelector("+JSONObject.quote(selector)+");"
                    + "const r=target.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;"
                    + "return target.contains(document.elementFromPoint(x,y))"
                    + "?{x:x*devicePixelRatio,y:y*devicePixelRatio}:null;})()",value->{result.set(value);ready.countDown();});
        });
        if (!ready.await(5,TimeUnit.SECONDS)||"null".equals(result.get())) throw new AssertionError("Controle fora de vista: "+selector);
        JSONObject point=new JSONObject(result.get());
        int x=offset[0]+(int)Math.round(point.getDouble("x")), y=offset[1]+(int)Math.round(point.getDouble("y"));
        return new Rect(x,y,x+1,y+1);
    }

    private AccessibilityNodeInfo awaitAccessibleNode(UiAutomation ui,String label) {
        long deadline=SystemClock.uptimeMillis()+12000;
        CharSequence windowPackage=null;
        do {
            AccessibilityNodeInfo root=ui.getRootInActiveWindow();
            if (root!=null) {
                windowPackage=root.getPackageName();
                AccessibilityNodeInfo match=findAccessibleNode(root,label);
                if (match!=null) return match;
            }
            SystemClock.sleep(200);
        } while (SystemClock.uptimeMillis()<deadline);
        throw new AssertionError("Controle acessível ausente: "+label+" (janela "+windowPackage+")");
    }

    private AccessibilityNodeInfo findAccessibleNode(AccessibilityNodeInfo node,String label) {
        if (node==null) return null;
        if (node.isVisibleToUser()&&node.isClickable()
                && (String.valueOf(node.getContentDescription()).startsWith(label)
                    || String.valueOf(node.getText()).startsWith(label))) return node;
        for (int i=0;i<node.getChildCount();i++) {
            AccessibilityNodeInfo match=findAccessibleNode(node.getChild(i),label);
            if (match!=null) return match;
        }
        return null;
    }

    private void awaitDocumentPicker(UiAutomation ui) {
        long deadline=SystemClock.uptimeMillis()+12000;
        do {
            AccessibilityNodeInfo root=ui.getRootInActiveWindow();
            if (isDocumentPicker(root)) return;
            SystemClock.sleep(200);
        } while (SystemClock.uptimeMillis()<deadline);
        throw new AssertionError("O seletor de documentos Android não abriu.");
    }

    private static boolean isDocumentPicker(AccessibilityNodeInfo root) {
        return root!=null && ("com.google.android.documentsui".contentEquals(root.getPackageName())
                || "com.android.documentsui".contentEquals(root.getPackageName()));
    }

    private void dismissDocumentPicker(UiAutomation ui) {
        for (int i=0;i<3;i++) {
            if (isDocumentPicker(ui.getRootInActiveWindow())
                    && !ui.performGlobalAction(AccessibilityService.GLOBAL_ACTION_BACK))
                throw new AssertionError("O Android recusou fechar o seletor.");
            long deadline=SystemClock.uptimeMillis()+1500;
            do {
                AccessibilityNodeInfo root=ui.getRootInActiveWindow();
                if (root!=null&&getTargetContext().getPackageName().contentEquals(root.getPackageName())) return;
                SystemClock.sleep(100);
            } while (SystemClock.uptimeMillis()<deadline);
        }
        throw new AssertionError("O seletor de documentos não devolveu o foco ao aplicativo.");
    }

    private void checkTalkBackBoard(WebView web) throws Exception {
        UiAutomation ui=getUiAutomation(UiAutomation.FLAG_DONT_SUPPRESS_ACCESSIBILITY_SERVICES);
        AccessibilityManager accessibility=getTargetContext().getSystemService(AccessibilityManager.class);
        if (!accessibility.isTouchExplorationEnabled()) throw new AssertionError("Ative o TalkBack para este teste.");
        openLocalMatch(web);
        awaitJs(web,"(document.querySelector('#board').scrollIntoView({block:'center',behavior:'instant'}),true)");
        focusBoardSquare(ui,"e2 peão das brancas",true);
        awaitJs(web,"sel==='e2' && g.history().length===0");
        focusBoardSquare(ui,"e4 vazia",true);
        awaitJs(web,"g.history().join(' ')==='e4' && document.querySelector('#boardStatus').textContent.includes('Pretas jogam.')");
        awaitJs(web,"(document.querySelector('#flipGame').click(),"
                + " document.querySelector('#boardOrientation').textContent==='Pretas na parte inferior.')");
        focusBoardSquare(ui,"e7 peão das pretas",false);
        awaitJs(web,"g.history().length===1 && !sel");
    }

    private void focusBoardSquare(UiAutomation ui,String label,boolean activate) {
        AccessibilityNodeInfo node=awaitAccessibleNode(ui,label);
        if (!node.isAccessibilityFocused()&&!node.performAction(AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS))
            throw new AssertionError("A WebView recusou o foco de acessibilidade em "+label);
        long deadline=SystemClock.uptimeMillis()+5000;
        String lastFocus="";
        do {
            AccessibilityNodeInfo root=ui.getRootInActiveWindow();
            AccessibilityNodeInfo focused=root==null?null:root.findFocus(AccessibilityNodeInfo.FOCUS_ACCESSIBILITY);
            if (focused!=null && (String.valueOf(focused.getContentDescription()).startsWith(label)
                    || String.valueOf(focused.getText()).startsWith(label))) {
                if (activate&&!focused.performAction(AccessibilityNodeInfo.ACTION_CLICK))
                    throw new AssertionError("A WebView recusou a ativação acessível em "+label);
                return;
            }
            if (focused!=null) lastFocus=String.valueOf(focused.getText())+" "+focused.getContentDescription();
            SystemClock.sleep(100);
        } while (SystemClock.uptimeMillis()<deadline);
        throw new AssertionError("O TalkBack não focalizou "+label+" (foco observado: "+lastFocus+")");
    }

    private void touch(UiAutomation ui,Rect rect) {
        long down=SystemClock.uptimeMillis();
        for (int action:new int[]{MotionEvent.ACTION_DOWN,MotionEvent.ACTION_UP}) {
            MotionEvent touch=MotionEvent.obtain(down,SystemClock.uptimeMillis(),action,rect.centerX(),rect.centerY(),0);
            touch.setSource(InputDevice.SOURCE_TOUCHSCREEN);
            try {
                if (!ui.injectInputEvent(touch,true)) throw new AssertionError("O Android recusou o toque.");
            } finally { touch.recycle(); }
            SystemClock.sleep(30);
        }
    }

    private void openLocalMatch(WebView web) throws InterruptedException {
        awaitJs(web, "(document.querySelector('[data-t=jogar]').click(), !!document.querySelector('#playSetup [data-m=\"2p\"]'))");
        awaitJs(web, "(document.querySelector('#playSetup [data-m=\"2p\"]').click(), !!document.querySelector('[data-group=\"4\"]'))");
        awaitJs(web, "(document.querySelector('[data-group=\"4\"]').click(),"
                + " matchOpen && mode==='2p' && g.fen()===new Chess().fen())");
    }

    private void checkOfflineMatch(WebView web) throws InterruptedException {
        openLocalMatch(web);
        awaitJs(web, "(() => {"
                + "window.lcOfflineCheck={history:JSON.stringify(H),rating:localStorage.getItem('lcr')};"
                + "gameSaved=true;return true;})()");
        for (String move : new String[]{"f2f3","e7e5","g2g4","d8h4"}) {
            String from=move.substring(0,2), to=move.substring(2);
            awaitJs(web, "(() => {"
                    + "const before=g.history().length;"
                    + "document.querySelector('[data-square="+from+"]').click();"
                    + "document.querySelector('[data-square="+to+"]').click();"
                    + "return g.history().length===before+1;})()");
        }
        awaitJs(web, "g.in_checkmate() && outcome?.w==='b' && g.history().join(' ')==='f3 e5 g4 Qh4#'");
        awaitJs(web, "JSON.stringify(H)===window.lcOfflineCheck.history && "
                + "localStorage.getItem('lcr')===window.lcOfflineCheck.rating");
    }

    private void checkOfflineLanguage(WebView web) throws InterruptedException {
        awaitJs(web,"(() => {window.lcLanguagePrefs=localStorage.getItem('lcPrefs');window.lcOriginalLanguage=uiLanguage;"
                + "(document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click());return tab==='config';})()");
        try {
            for (String language:new String[]{"en","es"}) {
                awaitJs(web,"(() => {const choice=document.querySelector('[data-pref=language]');"
                        + "choice.value="+JSONObject.quote(language)+";choice.dispatchEvent(new Event('change'));"
                        + "return document.documentElement.lang===choice.value;})()");
                openLocalMatch(web);
                awaitJs(web,"document.querySelector('[data-square=e2]').getAttribute('aria-label')==="
                        +(language.equals("en")?"'e2 white pawn'":"'e2 peón de las blancas'"));
                awaitJs(web,"(document.querySelector('[data-square=e2]').click(),document.querySelector('[data-square=e4]').click(),true)");
                awaitJs(web,"g.history()[0]==='e4' && document.querySelector('#boardStatus').textContent.includes("
                        +(language.equals("en")?"'Black to move.'":"'Juegan las negras.'")+")");
                // Leave the disposable match without recording an abandonment.
                awaitJs(web,"(matchOpen=false,selectTab('config'),!!document.querySelector('[data-pref=language]'))");
            }
        } finally {
            awaitJs(web,"(() => {if (lcLanguagePrefs===null) localStorage.removeItem('lcPrefs');"
                    + "else localStorage.setItem('lcPrefs',lcLanguagePrefs);"
                    + "window.LanceFiles?.setLanguage?.(lcOriginalLanguage);"
                    + "return localStorage.getItem('lcPrefs')===lcLanguagePrefs;})()");
        }
    }

    private void checkLocalizedLearning(WebView web) throws InterruptedException {
        awaitJs(web,"(() => {window.lcLibraryOriginal=Object.fromEntries(DATA_KEYS.map(key=>[key,localStorage.getItem(key)]));"
                + "window.lcLibraryOriginalLanguage=uiLanguage;return true;})()");
        try {
            for (String language:new String[]{"en","es"}) {
                awaitJs(web,"((document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click()),tab==='config')");
                awaitJs(web,"(() => {const choice=document.querySelector('[data-pref=language]');"
                        + "choice.value="+JSONObject.quote(language)+";choice.dispatchEvent(new Event('change'));"
                        + "return uiLanguage===choice.value;})()");
                if ("localized-editor".equals(mode)) {
                    checkLocalizedEditor(web,language);
                    continue;
                }
                if ("localized-endgames".equals(mode)) {
                    checkLocalizedEndgames(web,language);
                    continue;
                }
                if ("localized-puzzles".equals(mode)) {
                    checkLocalizedPuzzles(web,language);
                    continue;
                }
                if ("localized-progress".equals(mode)) {
                    checkLocalizedProgress(web,language);
                    continue;
                }
                if ("localized-history".equals(mode)) {
                    checkLocalizedHistory(web,language);
                    continue;
                }
                if ("localized-openings".equals(mode)) {
                    checkLocalizedOpenings(web,language);
                    continue;
                }
                if ("localized-arena".equals(mode)) {
                    checkLocalizedArena(web,language);
                    continue;
                }
                for (int index=0;index<3;index++) {
                    awaitJs(web,"(document.querySelector('[data-t=aprender]').click(),"
                            + "document.querySelector('[data-section=masters]').click(),"
                            + "document.querySelector('[data-master=\""+index+"\"]').click(),"
                            + "master.game===MASTER_GAMES["+index+"])");
                    awaitJs(web,"(document.querySelector('[data-chapter=\"0\"]').click(),"
                            + "document.querySelector('.study-tools p span[lang='+uiLanguage+']')?.textContent"
                            + "===libraryTranslation(master.game).chapters[0][1])");
                    awaitJs(web,"(document.querySelector('#guidedOpen').click(), !!master.variant)");
                    awaitJs(web,"(document.querySelector('#guidedNext').click(), master.variant.cursor===1"
                            + " && document.querySelector('#msg span[lang='+uiLanguage+']')?.textContent"
                            + "===libraryTranslation(master.game).variations[master.variant.line.ply].comments[0])");
                    awaitJs(web,"(document.querySelector('#libraryExercise').click(), !!master.exercise"
                            + " && document.querySelector('.study-tools p span[lang='+uiLanguage+']')?.textContent"
                            + "===libraryTranslation(master.game).exercise.question)");
                }
            }
        } finally {
            awaitJs(web,"(() => {for (const [key,value] of Object.entries(lcLibraryOriginal)) {"
                    + "if (localStorage.getItem(key)===value) continue;"
                    + "if (value===null) localStorage.removeItem(key);else localStorage.setItem(key,value);}"
                    + "window.LanceFiles?.setLanguage?.(lcLibraryOriginalLanguage);"
                    + "return Object.entries(lcLibraryOriginal).every(([key,value])=>localStorage.getItem(key)===value);})()");
        }
    }

    private void checkPhysicalClock(Activity app,WebView web) throws Exception {
        awaitJs(web,"(document.querySelector('[data-t=jogar]').click(),!!document.querySelector('#openPhysicalClock'))");
        awaitJs(web,"(document.querySelector('#openPhysicalClock').click(),document.querySelector('#physicalClock').open)");
        awaitJs(web,"(() => {const form=document.querySelector('#physicalClockSetup');"
                + "const mode=document.querySelector('#physicalClockMode');mode.value='fixed';"
                + "mode.dispatchEvent(new Event('change'));form.querySelector('input[name=white]').value='30';"
                + "form.querySelector('input[name=black]').value='3';form.requestSubmit();"
                + "return !document.querySelector('#physicalClockPlay').hidden;})()");
        awaitJs(web,"(() => {document.querySelector('#physicalClockRun').click();"
                + "const white=document.querySelector('[data-clock-side=\"0\"]');white.click();white.click();"
                + "return document.querySelector('[data-clock-side=\"1\"]').dataset.active==='true';})()");
        awaitJs(web,"(document.querySelector('#physicalClockRun').click(),!document.querySelector('#physicalClockAdjust').hidden)");
        try {
            for (boolean landscape : new boolean[]{false,true}) {
                int orientation=landscape?ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE:ActivityInfo.SCREEN_ORIENTATION_PORTRAIT;
                runOnMainSync(()->app.setRequestedOrientation(orientation));
                awaitJs(web,"matchMedia('(orientation: "+(landscape?"landscape":"portrait")+")').matches"
                        + " && document.querySelector('#physicalClock').open"
                        + " && document.querySelector('[data-clock-side=\"0\"] span').textContent.includes(' · 1 ')");
            }
            awaitJs(web,"(document.querySelector('#physicalClockRun').click(),"
                    + "document.querySelector('[data-clock-side=\"1\"]').dataset.active==='true')");
            runOnMainSync(()->{
                if (!app.moveTaskToBack(true)) throw new AssertionError("O relógio não foi para o segundo plano.");
            });
            try {
                awaitJs(web,"document.hidden");
                SystemClock.sleep(3500);
            } finally {
                UiAutomation ui=getUiAutomation(UiAutomation.FLAG_DONT_SUPPRESS_ACCESSIBILITY_SERVICES);
                try (InputStream output=new ParcelFileDescriptor.AutoCloseInputStream(ui.executeShellCommand(
                        "am start -W -f 0x30000000 -n br.com.lancecerto.restorecheck/br.com.lancecerto.app.MainActivity"))) {
                    byte[] buffer=new byte[512];
                    while (output.read(buffer)!=-1) {}
                }
            }
            awaitJs(web,"!document.hidden && document.querySelector('#physicalClockRun').disabled"
                    + " && document.querySelector('[data-clock-side=\"1\"] time').textContent==='0:00'");
            awaitJs(web,"(window.lanceNativeBack(),!document.querySelector('#physicalClock').open)");
        } finally {
            runOnMainSync(()->app.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED));
        }
    }

    private void checkArenaLayout(Activity app,WebView web) throws InterruptedException {
        String squareBoards="(() => {const boards=[...document.querySelectorAll('#board,.arena-mini')];"
                + "return boards.length===arena.session.boards.length+1 && boards.every(board=>{"
                + "const bounds=board.getBoundingClientRect();"
                + "const cells=[...board.querySelectorAll(board.id==='board'?'[role=gridcell]':':scope > i')];"
                + "return cells.length===64 && cells.every(cell=>{const box=cell.getBoundingClientRect();"
                + "return box.width>0 && Math.abs(box.width-box.height)<=1 && box.top>=bounds.top-1"
                + " && box.left>=bounds.left-1 && box.right<=bounds.right+1 && box.bottom<=bounds.bottom+1;});"
                + "});})()";
        try {
            for (String option : new String[]{"0","count.options.length-1"}) {
                awaitJs(web,"(() => {selectTab('arena');const count=document.querySelector('#arenaCount');"
                        + "count.selectedIndex="+option+";count.dispatchEvent(new Event('change'));"
                        + "const colors=document.querySelector('#arenaColors');colors.value='mix';"
                        + "colors.dispatchEvent(new Event('change'));document.querySelector('#arenaStart').click();"
                        + "return arena.session?.boards.length===Number(count.value);})()");
                for (boolean landscape : new boolean[]{false,true}) {
                    int orientation=landscape?ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE:ActivityInfo.SCREEN_ORIENTATION_PORTRAIT;
                    runOnMainSync(()->app.setRequestedOrientation(orientation));
                    awaitJs(web,"matchMedia('(orientation: "+(landscape?"landscape":"portrait")+")').matches");
                    awaitJs(web,"document.querySelector('#board [data-square]')?.dataset.square==='a8' && "+squareBoards);
                    awaitJs(web,"(document.querySelector('[data-arena-index=\"1\"]').click(),"
                            + "arena.selected===1 && arena.session.boards[1].human==='b')");
                    awaitJs(web,"document.querySelector('#board [data-square]')?.dataset.square==='h1' && "+squareBoards);
                    awaitJs(web,"(document.querySelector('[data-arena-index=\"0\"]').click(),arena.selected===0)");
                }
                awaitJs(web,"(arenaPause(),arena.session=null,selectTab('aprender'),tab==='aprender')");
            }
        } finally {
            runOnMainSync(()->app.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED));
        }
    }

    private void checkLocalizedArena(WebView web,String language) throws InterruptedException {
        boolean english=language.equals("en");
        String title=english?"'Offline modes'":"'Modos sin conexión'";
        awaitJs(web,"((document.querySelector('#appNav [data-t=jogar]').click(),document.querySelector('#playOpenArena').click()),"
                + "document.querySelector('#arenaArea .settings-card h2').textContent==="+title+")");
        awaitJs(web,"(() => {const select=(id,value)=>{const field=document.getElementById(id);"
                + "field.value=value;field.dispatchEvent(new Event('change'));};select('arenaCount','3');"
                + "const panel=document.querySelector('#arenaCustom');panel.open=true;"
                + "select('arenaBoardRating1','1400');select('arenaBoardTime1','3+2');"
                + "select('arenaBoardTime2','5+3');select('arenaBoardColor2','b');select('arenaTime','5');"
                + "panel.open=false;document.querySelector('#arenaStart').click();return true;})()");
        try {
            awaitJs(web,"arena.session.boards.length===3 && "
                    + "arena.session.boards.map(board=>board.increment).join()==='0,2000,3000' && "
                    + "arena.session.boards[1].rating===1400 && arena.session.boards[2].human==='b' && "
                    + "document.querySelector('#arenaControls h2').textContent==="+(english?"'Simul'":"'Simultánea'"));
            awaitJs(web,"arena.session.boards.map(board=>board.chess.history().length).join()==='0,1,1'");
            awaitJs(web,"(() => {document.querySelector('[data-arena-index=\\\"2\\\"]').click();"
                    + "const board=arena.session.boards[2];board.anchor=performance.now()-500;"
                    + "const move=g.moves({verbose:true})[0];tap(move.from);tap(move.to);"
                    + "return arena.selected===0 && board.left.b>=302200 && board.left.b<=302500;})()");
            awaitJs(web,"arena.session.boards[2].chess.history().length===3 && "
                    + "document.querySelectorAll('.arena-mini i').length===192 && "
                    + "(arenaClocks(),[...document.querySelectorAll('[data-arena-clock]')].every(clock=>!clock.textContent.includes('0:00')))");
            awaitJs(web,"(() => {const board=arena.session.boards[0];"
                    + "board.chess.load('7k/5Q2/5K2/8/8/8/8/8 w - - 0 1');arenaDraw();"
                    + "arenaSubmit(board.chess.moves({verbose:true}).find(move=>move.san.endsWith('#')));"
                    + "const confirmOriginal=window.confirm;"
                    + "try {window.confirm=()=>true;document.querySelector('#arenaStop').click();}"
                    + "finally {window.confirm=confirmOriginal;}"
                    + "const report=document.querySelector('#arenaSavedReport');return report.querySelectorAll('li').length===3"
                    + " && report.querySelector('li').textContent.includes("
                    +(english?"'1-0 · Checkmate'":"'1-0 · Jaque mate'")+") && report.querySelector('p').textContent.includes("
                    +(english?"'Completed: 1 · Interrupted: 2'":"'Terminadas: 1 · Interrumpidas: 2'")+");})()");
        } finally {
            awaitJs(web,"(arenaPause(),arena.session=null,selectTab('aprender'),tab==='aprender')");
        }
    }

    private void checkLocalizedOpenings(WebView web,String language) throws InterruptedException {
        boolean english=language.equals("en");
        String title=english?"'Sicilian Defense'":"'Defensa siciliana'";
        String comment="document.querySelector('#msg .bb span[lang='+uiLanguage+']')?.textContent";
        awaitJs(web,"(document.querySelector('[data-t=aprender]').click(),"
                + "document.querySelector('[data-section=openings]').click(),!!document.querySelector('#openingSearch'))");
        awaitJs(web,"(() => {for (const [id,value,event] of [['openingSide','b','change'],"
                + "['openingDifficulty','advanced','change'],['openingSearch','dragon','input']]) {"
                + "const field=document.getElementById(id);field.value=value;field.dispatchEvent(new Event(event));}"
                + "return document.querySelectorAll('#openingResults [data-opening]').length===1 && "
                + "document.querySelector('#openingResultCount').textContent==="
                +(english?"'1 opening found'":"'1 apertura encontrada'")+";})()");
        awaitJs(web,"(document.querySelector('[data-opening=\\\"0\\\"]').click(),"
                + "document.querySelectorAll('#lib .it').length===2 && "
                + "document.querySelector('#openingVariantsHeading').textContent==="
                +(english?"'Matching variations'":"'Variantes encontradas'")+")");
        awaitJs(web,"(document.querySelector('#openingsBack').click(),"
                + "document.querySelector('#openingSearch').value==='dragon')");
        awaitJs(web,"(document.querySelector('#openingClearFilters').click(),"
                + "document.querySelector('#openingRepertoire').click(),"
                + "document.querySelector('#repCreate h2').textContent==="
                +(english?"'New repertoire'":"'Nuevo repertorio'")+")");
        awaitJs(web,"(document.querySelector('#learnHome').click(),"
                + "document.querySelector('[data-section=openings]').click(),document.querySelector('[data-opening=\\\"0\\\"]').click(),"
                + "document.querySelector('#ttl').textContent==="+title+")");
        awaitJs(web,"(document.querySelector('[data-opening-line=\\\"-1\\\"]').click(),"
                + "document.querySelector('#next').click(),g.history().join()==='e4' && "
                +comment+(english?"?.startsWith('White occupies the center')":"?.startsWith('Las blancas ocupan el centro')")+")");
        awaitJs(web,"(document.querySelector('[data-p=pratica]').click(),true)");
        awaitJs(web,"!lock && g.history().join()==='e4'");
        awaitJs(web,"(document.querySelector('#lessonHint').click(),hint[1]==='c5' && "
                +comment+(english?"?.includes('attack d4')":"?.includes('atacas d4')")+")");
        awaitJs(web,"(document.querySelector('[data-p=prova]').click(),true)");
        try {
            awaitJs(web,"!lock && g.history().join()==='e4' && document.querySelector('#examPanel').textContent.includes("
                    +(english?"'The result does not affect your exam grade'":"'El resultado no afecta la nota de la prueba'")+")");
            for (String move:new String[]{"c7c5","d7d6","c5d4","g8f6"}) {
                awaitJs(web,"!lock && g.turn()==='b'");
                awaitJs(web,"(document.querySelector('[data-square="+move.substring(0,2)+"]').click(),"
                        + "document.querySelector('[data-square="+move.substring(2)+"]').click(),true)");
            }
            awaitJs(web,"exam.passed && (pp('sic:base').due>Date.now()) && !outcome && "
                    + "document.querySelector('#examPanel').textContent.includes("
                    +(english?"'Next review in'":"'Próximo repaso en'")+")");
        } finally {
            awaitJs(web,"(matchOpen=false,selectTab('aprender'),tab==='aprender')");
        }
    }

    private void checkLocalizedHistory(WebView web,String language) throws InterruptedException {
        boolean english=language.equals("en");
        awaitJs(web,"(H.unshift({m:'2p',variant:'pgn',d:'Data não informada',r:'Brancas venceram',"
                + "mv:['e4','e5'],players:['Helena','Diego'],fav:0}),true)");
        try {
            awaitJs(web,"((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()),document.querySelector('#hl').lang===uiLanguage"
                    + " && document.querySelector('.profile h2').textContent==="+(english?"'My mistakes'":"'Mis errores'")+")");
            awaitJs(web,"document.querySelector('.history-open').textContent.includes("
                    + (english?"'White wins'":"'Ganan las blancas'")+")");
            awaitJs(web,"(() => {const color=document.querySelector('.history-item select');"
                    + "color.value='w';color.dispatchEvent(new Event('change'));return H[0].mine==='w' && color.getAttribute('aria-label')==="
                    + (english?"'My side'":"'Mi color'")+";})()");
            awaitJs(web,"(document.querySelector('.history-item .st').click(),"
                    + "H[0].fav===1 && document.querySelector('.history-item .st').getAttribute('aria-pressed')==='true')");
            awaitJs(web,"(document.querySelector('.history-open').click(),tab==='rev' && R.g.r==='Brancas venceram'"
                    + " && R.g.mv.join()==='e4,e5')");
        } finally {
            awaitJs(web,"(H.shift(),true)");
        }
    }

    private void checkLocalizedProgress(WebView web,String language) throws InterruptedException {
        boolean english=language.equals("en");
        awaitJs(web,"(document.querySelector('[data-t=aprender]').click(),"
                + "document.querySelector('[data-section=training]').click(),document.querySelector('#learnMenu').lang===uiLanguage"
                + " && document.querySelector('#learnMenu h2').textContent==="
                + (english?"'Today’s plan'":"'Plan de hoy'")+")");
        awaitJs(web,"(() => {const time=document.querySelector('#trainingMinutes');time.value='40';"
                + "time.dispatchEvent(new Event('change'));"
                + "return [...document.querySelectorAll('#trainingDetails li')].reduce((sum,row)=>sum+parseInt(row.textContent,10),0)===40"
                + " && [...document.querySelectorAll('#learnMenu h2')].some(heading=>heading.textContent==="
                + (english?"'Completed activities'":"'Actividades completadas'")+");})()");
        awaitJs(web,"((document.querySelector('#appNav [data-t=analysis]').click(),document.querySelector('#analysisHistory').click()),"
                + "document.querySelector('#statsPeriod').closest('section').lang===uiLanguage && "
                + "document.querySelector('#hl h2').textContent==="+(english?"'Local progress'":"'Evolución local'")+")");
        awaitJs(web,"(() => {const period=document.querySelector('#statsPeriod');period.value='30';"
                + "period.dispatchEvent(new Event('change'));return document.querySelector('#statsContent').textContent.includes("
                + (english?"'Previous 30-day period'":"'Período anterior de 30 días'")+");})()");
    }

    private void checkLocalizedPuzzles(WebView web,String language) throws InterruptedException {
        String heading=language.equals("en")?"'Mate in 1'":"'Mate en 1'";
        awaitJs(web,"(document.querySelector('[data-t=aprender]').click(),"
                + "document.querySelector('[data-section=puzzles]').click(),document.querySelector('#learnMenu').lang===uiLanguage)");
        awaitJs(web,"(() => {for (const [id,value] of [['filterLength','1'],['filterTheme','mate'],"
                + "['filterMinRating','993'],['filterMaxRating','993']]) {const input=document.getElementById(id);"
                + "input.value=value;input.dispatchEvent(new Event(input.type==='number'?'input':'change'));}"
                + "document.querySelector('[data-level=random]').click();"
                + "return puzzle.id==='0YPQY' && document.querySelector('#learnActivity h2').textContent==="+heading+";})()");
        String playMate="(document.querySelector('[data-square=d4]').click(),document.querySelector('[data-square=h4]').click(),"
                + "puzzle.done && g.in_checkmate())";
        awaitJs(web,playMate);
        awaitJs(web,"document.querySelector('#learnActivity > p strong')?.textContent===uiText('Perfeito!')");
        awaitJs(web,"(() => {const attempt=progressData.results[puzzle.id];"
                + "window.lcPuzzleFirstRating=progressData.rating;attempt.due=1;"
                + "startPuzzleEntry(puzzlePool().find(entry=>entry[0]===puzzle.id),true);return puzzle.review;})()");
        awaitJs(web,playMate);
        awaitJs(web,"progressData.rating===lcPuzzleFirstRating");
    }

    private void checkLocalizedEditor(WebView web,String language) throws InterruptedException {
        boolean english=language.equals("en");
        String fen=JSONObject.quote("r3k2r/8/8/3pP3/8/8/8/R3K2R w KQkq d6 0 42");
        awaitJs(web,"(document.querySelector('[data-t=aprender]').click(),"
                + "document.querySelector('[data-section=lab]').click(),"
                + "document.querySelector('#openStudio').click(),!!document.querySelector('#studioFen'))");
        awaitJs(web,"(document.querySelector('#studioFen').value="+fen+","
                + "document.querySelector('#studioLoad').click(),g.fen()==="+fen+")");
        awaitJs(web,"(document.querySelector('#studioEditor').click(),"
                + "document.querySelector('#learnActivity h2').textContent==="
                + (english?"'Board editor'":"'Editor de tablero'")
                + " && document.querySelector('[data-editor-piece=wk]').getAttribute('aria-label')==="
                + (english?"'white king'":"'rey de las blancas'")+")");
        awaitJs(web,"(document.querySelector('#editorEmpty').click(),"
                + "document.querySelector('#editorApply').click(),"
                + "document.querySelector('#editorStatus').textContent.includes("
                + (english?"'must have two kings'":"'debe tener dos reyes'") + "))");
        awaitJs(web,"(document.querySelector('#editorBack').click(),document.querySelector('#studioEditor').click(),"
                + "document.querySelector('#editorFen').value==="+fen+")");
        awaitJs(web,"(document.querySelector('#editorApply').click(),document.querySelector('#studioFen').value==="+fen+")");
        awaitJs(web,"(document.querySelector('[data-square=e5]').click(),document.querySelector('[data-square=d6]').click(),"
                + "g.history({verbose:true})[0]?.flags.includes('e') && !g.get('d5'))");
    }

    private void checkLocalizedEndgames(WebView web,String language) throws InterruptedException {
        boolean english=language.equals("en");
        String feedback="document.querySelector('#msg span[lang='+uiLanguage+']')?.textContent";
        awaitJs(web,"(document.querySelector('[data-t=aprender]').click(),"
                + "document.querySelector('[data-section=encyclopedia]').click(),"
                + "document.querySelector('[data-study=philidor]').closest('section').querySelector('h2').textContent==="
                + (english?"'Checks from behind'":"'Jaques por detrás'")+")");
        awaitJs(web,"(document.querySelector('[data-study=philidor]').click(), studio.study.id==='philidor'"
                + " && document.querySelector('#learnActivity h2').textContent==="
                + (english?"'Rook ending · Philidor defense'":"'Final de torres · Defensa de Philidor'")+")");
        awaitJs(web,"(document.querySelector('[data-square=a6]').click(),document.querySelector('[data-square=a5]').click(),"
                + "g.history().length===0 && "+feedback+(english?"?.startsWith('Try a move')":"?.startsWith('Intenta una jugada')")+")");
        for (String move:new String[]{"a6a1","a1f1","e8f8"}) {
            awaitJs(web,"(document.querySelector('[data-square="+move.substring(0,2)+"]').click(),"
                    + "document.querySelector('[data-square="+move.substring(2)+"]').click(),true)");
        }
        awaitJs(web,"studio.done && g.history().join(' ')==='Ra1 Kf6 Rf1+ Ke6 Kf8' && "
                +feedback+(english?"?.includes('completed the defense')":"?.includes('completado la defensa')"));
        awaitJs(web,"(document.querySelector('[data-t=aprender]').click(),"
                + "document.querySelector('[data-section=endings]').click(),"
                + "document.querySelector('[data-study=cavalo-canto]').click(),studio.study.id==='cavalo-canto')");
        awaitJs(web,"(document.querySelector('[data-square=c1]').click(), document.querySelector('[data-square=b2]').click(),"
                + "g.history().join(' ')==='Bb2+ Ka2')");
        awaitJs(web,"(document.querySelector('[data-square=d3]').click(), document.querySelector('[data-square=c1]').click(),"
                + "studio.done && g.in_checkmate() && "+feedback
                + (english?"?.startsWith('Nc1 is also mate')":"?.startsWith('Cc1 también es mate')")+")");
    }

    private void checkHostedSocial(WebView web) throws InterruptedException {
        signInHosted(web);
        awaitJs(web,"(document.querySelector('#roomSocial').click(), !!socialInbox?.open)");
        awaitJs(web,"roomRealtime?.topic==='realtime:lance-social' && roomRealtime.ready && "
                + "!roomRealtime.dirty && !socialWork.has(socialInbox) && (clearTimeout(socialTimer),true)");
        signalRealtimeReady();
        awaitJs(web,"!![...socialInbox.querySelectorAll('.social-contacts button')].find(button=>button.textContent==='Aceitar')");
        awaitJs(web,"(() => {"
                + "[...socialInbox.querySelectorAll('.social-contacts button')].find(button=>button.textContent==='Aceitar').click();"
                + "return true;})()");
        awaitJs(web,"!!socialInbox.querySelector('.social-invites button')");
        awaitJs(web,"(socialInbox.querySelector('[data-social-close]').click(), !socialInbox?.open)");
        awaitJs(web,"!roomRealtime");
    }

    private void signInHosted(WebView web) throws InterruptedException {
        String email = options.getString("email", "");
        String password = options.getString("password", "");
        if (!email.matches("lc[0-9a-f]{8}@example\\.org") || password.length() < 24) {
            throw new AssertionError("Forneça credenciais descartáveis.");
        }
        awaitJs(web, "(document.querySelector('[data-t=jogar]').click(), !!document.querySelector('#openRooms'))");
        awaitJs(web, "(document.querySelector('#openRooms').click(), tab==='online')");
        awaitJs(web, "!!document.querySelector('#roomLogin')");
        awaitJs(web, "(() => {const form=document.querySelector('#roomLogin');"
                + "form.elements.email.value="+JSONObject.quote(email)+";"
                + "form.elements.password.value="+JSONObject.quote(password)+";"
                + "form.requestSubmit();return true;})()", "Envio do formulário de login descartável");
        awaitJs(web, "!!onlineRoom.session && (!!document.querySelector('#roomJoin')"
                + ("hosted-ranked-rematch".equals(mode)?" || !!onlineRoom.room":"") + ")");
    }

    private String hostedCode() {
        String code=options.getString("room","");
        if (!code.matches("[0-9a-f]{24}")) throw new AssertionError("Forneça um código de teste.");
        return code;
    }

    private void signalRealtimeReady() {
        Bundle ready=new Bundle();
        ready.putString("realtime","ready");
        sendStatus(1,ready);
        String marker=options.getString("marker","");
        if (marker.matches("[0-9a-f]{16}")) android.util.Log.i("LanceCertoTest","Realtime ready "+marker);
    }

    private void checkHostedQueue(WebView web) throws InterruptedException {
        awaitJs(web,"(() => {const mode=document.querySelector('#roomMode');mode.value='ranked';"
                + "mode.dispatchEvent(new Event('change'));document.querySelector('#matchFind').click();return true;})()");
        awaitJs(web,"onlineRoom.queued && roomRealtime?.ready && !roomRealtime.dirty && !onlineRoom.pending && "
                + "(clearTimeout(onlineRoom.poll),true)");
        signalRealtimeReady();
        awaitJs(web,"!onlineRoom.queued && onlineRoom.room?.status==='playing' && onlineRoom.room?.rated");
        awaitJs(web,"roomCanMove() && roomRealtime?.ready && !roomRealtime.dirty");
        awaitJs(web,"(() => {clearTimeout(onlineRoom.poll);"
                + "const from=onlineRoom.room.side==='w'?'e2':'e7',to=from==='e2'?'e4':'e5';"
                + "document.querySelector('[data-square='+from+']').click();"
                + "document.querySelector('[data-square='+to+']').click();return true;})()");
        awaitJs(web,"onlineRoom.room?.moves.length===2 && onlineRoom.room.status==='over'");
        awaitJs(web,"(document.querySelector('#roomExit').click(), !onlineRoom.room)");
        awaitJs(web,"(document.querySelector('#roomLogout').click(), !onlineRoom.session)");
    }

    private void checkHostedSimultaneous(WebView web) throws InterruptedException {
        awaitJs(web,"(document.querySelector('#roomSimul').click(),!!document.querySelector('#simulForm'))");
        awaitJs(web,"(() => {const speed=document.querySelector('[data-simul-speed=\"0\"]');"
                + "speed.value='blitz';speed.dispatchEvent(new Event('change'));"
                + "document.querySelector('#simulForm').requestSubmit();return true;})()");
        awaitJs(web,"onlineRoom.simultaneous?.length===2 && document.querySelectorAll('.arena-mini i').length===128"
                + " && roomRealtime?.ready && !roomRealtime.dirty && !onlineRoom.pending");
        AtomicReference<String> invites=new AtomicReference<>();
        CountDownLatch received=new CountDownLatch(1);
        runOnMainSync(()->web.evaluateJavascript("onlineRoom.simultaneous.map(board=>board.room.code).join(',')",value->{
            invites.set(value);
            received.countDown();
        }));
        if (!received.await(3,TimeUnit.SECONDS)||invites.get()==null
                ||!invites.get().matches("\"[0-9a-f]{24},[0-9a-f]{24}\""))
            throw new AssertionError("Os convites descartáveis não foram gerados.");
        Bundle status=new Bundle();
        status.putString("simul_invites",invites.get().replace("\"",""));
        sendStatus(1,status);
        awaitJs(web,"onlineRoom.simultaneous.every(board=>board.room.status==='playing')"
                + " && onlineRoom.simultaneous[1].room.moves.join()==='d2d4'");
        awaitJs(web,"onlineRoom.simultaneous[0].room.pace==='blitz' && onlineRoom.simultaneous[0].room.side==='w'"
                + " && onlineRoom.simultaneous[1].room.pace==='rapid' && onlineRoom.simultaneous[1].room.side==='b'"
                + " && onlineRoom.simultaneous.every(board=>roomTime(board.room.turn,board)>0)"
                + " && roomTime('w',onlineRoom.simultaneous[0])<roomTime('b',onlineRoom.simultaneous[1])");
        awaitJs(web,"(document.querySelector('[data-simul-board=\"0\"]').click(),!flip && roomCanMove())");
        awaitJs(web,"(document.querySelector('[data-square=e2]').click(),document.querySelector('[data-square=e4]').click(),true)");
        awaitJs(web,"onlineRoom.room?.simul_board===2 && flip && roomCanMove()");
        awaitJs(web,"(document.querySelector('[data-square=d7]').click(),document.querySelector('[data-square=d5]').click(),true)");
        awaitJs(web,"onlineRoom.simultaneous[0].room.moves.join()==='e2e4'"
                + " && onlineRoom.simultaneous[1].room.moves.join()==='d2d4,d7d5'");
        awaitJs(web,"(document.querySelector('#simulClose').click(),!onlineRoom.simultaneous && !roomRealtime)");
        awaitJs(web,"(document.querySelector('#simulResume').click(),true)");
        awaitJs(web,"onlineRoom.simultaneous?.[0].room.moves.join()==='e2e4'"
                + " && onlineRoom.simultaneous[1].room.moves.join()==='d2d4,d7d5'"
                + " && onlineRoom.simultaneous[0].room.result==='1-0'"
                + " && onlineRoom.simultaneous[1].room.draw_offer==='w'");
        awaitJs(web,"(document.querySelector('[data-simul-board=\"1\"]').click(),"
                + "document.querySelector('[data-room-action=accept]').click(),true)");
        awaitJs(web,"onlineRoom.simultaneous[1].room.result==='1/2-1/2'"
                + " && document.querySelector('#roomControls').textContent.includes('1 vitória · 1 empate · 0 derrotas')");
        awaitJs(web,"(document.querySelector('#simulClose').click(),document.querySelector('#simulBack').click(),"
                + "document.querySelector('#roomLogout').click(),!onlineRoom.session)");
    }

    private void checkHostedStudy(WebView web) throws InterruptedException {
        String code=hostedCode();
        awaitJs(web,"(document.querySelector('#roomStudy').click(),sharedStudy.active)");
        awaitJs(web,"!sharedStudy.task && !!document.querySelector('#studyOnlineJoin')");
        awaitJs(web,"(() => {const form=document.querySelector('#studyOnlineJoin');"
                + "form.elements.code.value="+JSONObject.quote(code)+";"
                + "form.requestSubmit();return true;})()","Entrada no estudo descartável");
        awaitJs(web,"sharedStudy.room && roomRealtime?.ready && !roomRealtime.dirty && !sharedStudy.task && "
                + "(clearTimeout(sharedStudy.timer),true)");
        signalRealtimeReady();
        awaitJs(web,"sharedStudy.room?.moves[0]==='e2e4' && g.get('e4')?.type==='p'");
        awaitJs(web,"(() => {const form=document.querySelector('#studyNoteForm');"
                + "form.elements.note.value='Nota do A35';form.requestSubmit();return true;})()");
        awaitJs(web,"sharedStudy.room.notes.some(note=>note.text==='Nota do A35'&&note.mine)");
        awaitJs(web,"sharedStudy.room?.closed && !roomRealtime");
    }

    private void checkHostedSyncSegments(WebView web) throws InterruptedException {
        awaitJs(web,"(() => {const game={m:'2p',r:'Empate',d:'Base local do ensaio',mv:['Nf3']};"
                + "addHistoryGame(game).then(()=>window.syncBaseSaved=true);return true;})()");
        awaitJs(web,"window.syncBaseSaved===true");
        signInHosted(web);
        awaitJs(web,"(document.querySelector('#roomSync').click(),true)");
        awaitJs(web,"typeof LanceOnline.readChunk==='function'&&!!document.querySelector('#syncUpload')");
        awaitJs(web,"(() => {const games=Array.from({length:400},(_,i)=>({m:'2p',r:'Empate',"
                + "d:'Ensaio segmentado '+i,mv:['e4','c5'],notes:{0:'♟'.repeat(580)+i}}));"
                + "historyStore.revision().then(revision=>historyStore.replace(games,revision))"
                + ".then(()=>window.syncSampleSaved=true);return true;})()");
        awaitJs(web,"window.syncSampleSaved===true");
        awaitJs(web,"(document.querySelector('#syncRefresh').click(),true)");
        awaitJs(web,"document.querySelector('.social-status')?.textContent===uiText('Cópias comparadas.')");
        awaitJs(web,"(() => {const send=roomAuthorized;roomAuthorized=async (...args)=>{"
                + "const response=await send(...args);if(args[1].type==='syncHistoryCommit')"
                + "window.syncSegmentManifest=response.payload.history.lch;return response;};"
                + "window.confirm=()=>true;document.querySelector('[data-sync-group=history]').checked=true;"
                + "document.querySelector('#syncUpload').click();return true;})()");
        awaitJs(web,"window.syncSegmentManifest?.parts>1 && window.syncSegmentManifest.games===400"
                + " && document.querySelector('.social-status')?.textContent===uiText('Cópia enviada.')");
        awaitJs(web,"(() => {const send=roomAuthorized;window.syncNewParts=0;roomAuthorized=async (...args)=>{"
                + "const response=await send(...args);if(args[1].type==='syncHistoryPut')window.syncNewParts++;"
                + "if(args[1].type==='syncHistoryCommitReuse')window.syncReused=args[1].reused.length;return response;};"
                + "addHistoryGame({m:'2p',r:'Empate',d:'Uma partida nova',mv:['c4','e5']})"
                + ".then(()=>window.syncChangesSaved=true);return true;})()");
        awaitJs(web,"window.syncChangesSaved===true");
        awaitJs(web,"(document.querySelector('#syncRefresh').click(),true)");
        awaitJs(web,"document.querySelector('.social-status')?.textContent===uiText('Cópias comparadas.')");
        awaitJs(web,"(document.querySelector('[data-sync-group=history]').checked=true,document.querySelector('#syncUpload').click(),true)");
        awaitJs(web,"window.syncNewParts===1 && window.syncReused===window.syncSegmentManifest.parts"
                + " && document.querySelector('.social-status')?.textContent===uiText('Cópia enviada.')");
        awaitJs(web,"(() => {historyStore.revision().then(revision=>historyStore.replace("
                + "[{m:'2p',r:'Empate',d:'Base para recuperação segmentada',mv:['Nf3']}],revision))"
                + ".then(()=>window.syncRecoverySeed=true);return true;})()");
        awaitJs(web,"window.syncRecoverySeed===true");
        awaitJs(web,"(document.querySelector('#syncRefresh').click(),true)");
        awaitJs(web,"document.querySelector('.social-status')?.textContent===uiText('Cópias comparadas.')");
        awaitJs(web,"(document.querySelector('[data-sync-group=history]').checked=true,document.querySelector('#syncDownload').click(),true)");
        awaitJs(web,"window.syncRecoverySeed===undefined && H[0]?.d==='Uma partida nova'");
        awaitJs(web,"(() => {savedHistory().then(({entries})=>window.syncSegmentNotes=entries.length===401"
                + "&&entries.at(-1).game.notes[0].endsWith('399'));return true;})()");
        awaitJs(web,"window.syncSegmentNotes===true");
        awaitJs(web,"((document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click()),true)");
        awaitJs(web,"document.querySelector('#syncUndo')?.closest('section').hidden===false");
        awaitJs(web,"(window.confirm=()=>true,document.querySelector('#syncUndo').click(),true)");
        awaitJs(web,"H[0]?.d==='Base para recuperação segmentada' && H[0]?.mv.join()==='Nf3'");
    }

    private void checkHostedSyncDelta(WebView web) throws InterruptedException {
        awaitJs(web,"(addHistoryGame({m:'2p',r:'Empate',d:'Partida local sintética',mv:['Nf3']}),true)");
        signInHosted(web);
        awaitJs(web,"(() => {const send=roomAuthorized;roomAuthorized=async (...args)=>{"
                + "const response=await send(...args);const type=args[1].type;"
                + "if(type==='syncReadSince'&&response.patch) window.syncDeltaReceived=response.patch.base;"
                + "return response;};document.querySelector('#roomSync').click();return true;})()");
        awaitJs(web,"!!document.querySelector('#syncDelete')&&typeof LanceOnline.readChunk==='function'");
        signalRealtimeReady();
        awaitJs(web,"(() => {if (window.syncDeltaReceived===1) return true;"
                + "const button=document.querySelector('#syncRefresh');if(button&&!button.disabled)button.click();return false;})()");
        awaitJs(web,"(() => {const button=document.querySelector('#syncDownload');if(button?.disabled)return false;"
                + "sessionStorage.setItem('syncDeltaProbe','checked');window.confirm=()=>true;"
                + "document.querySelector('[data-sync-group=history]').checked=true;button.click();return true;})()");
        awaitJs(web,"H[0]?.mv.join()==='e4,c5' && !!sessionStorage.getItem('syncDeltaProbe')");
        signInHosted(web);
        awaitJs(web,"(() => {const send=roomAuthorized;roomAuthorized=async (...args)=>{"
                + "const response=await send(...args);if(args[1].type==='syncWriteHistoryDelta') "
                + "window.syncDeltaUploaded=response.revision;return response;};"
                + "addHistoryGame({m:'2p',r:'Empate',d:'Partida enviada pelo Android',mv:['c4','e5']})"
                + ".then(()=>window.syncDeltaLocalSaved=true);return true;})()");
        awaitJs(web,"window.syncDeltaLocalSaved===true");
        awaitJs(web,"(document.querySelector('#roomSync').click(),true)");
        awaitJs(web,"!!document.querySelector('#syncDelete') && !document.querySelector('[data-sync-group=history]').disabled");
        awaitJs(web,"(window.confirm=()=>true,document.querySelector('[data-sync-group=history]').checked=true,"
                + "document.querySelector('#syncUpload').click(),true)");
        awaitJs(web,"window.syncDeltaUploaded===3 && document.querySelector('[data-sync-group=history]').disabled");
        awaitJs(web,"(document.querySelector('[data-social-close]').click(),(document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click()),true)");
        awaitJs(web,"document.querySelector('#syncUndo')?.closest('section').hidden===false");
        awaitJs(web,"(window.confirm=()=>true,document.querySelector('#syncUndo').click(),true)");
        awaitJs(web,"H[0]?.mv.join()==='Nf3' && H[0]?.d==='Partida local sintética'");
    }

    private void checkHostedSync(WebView web) throws InterruptedException {
        String snapshot="sessionStorage.getItem('lcAndroidSyncProbe')";
        String readProbe="JSON.parse("+snapshot+")";
        String dataDigest="crypto.subtle.digest('SHA-256',new TextEncoder().encode("
                + "JSON.stringify(DATA_KEYS.map(key=>localStorage.getItem(key)))))";
        awaitJs(web,"(() => {if ("+snapshot+" || localStorage.getItem(SYNC_RECOVERY)"
                + " || typeof LanceOnline.readChunk!=='function') return false;"
                + "const settings=['lcPrefs','lcv'].map(key=>[key,localStorage.getItem(key)]);"
                + "if (!settings.every(([key,raw])=>raw===null||readSaved(key,null)!==null"
                + " && JSON.stringify(readSaved(key,null))===raw)) return false;"
                + dataDigest+".then(digest=>sessionStorage.setItem('lcAndroidSyncProbe',"
                + "JSON.stringify({settings,digest:[...new Uint8Array(digest)].join(',')})));"
                + "return true;})()", "Pré-condições para preservar as configurações e a recuperação local");
        try {
            awaitJs(web,"!!"+snapshot);
            signInHosted(web);
            awaitJs(web,"(document.querySelector('#roomSync').click(),true)");
            awaitJs(web,"!!document.querySelector('#syncDelete')"
                    + " && !document.querySelector('[data-sync-group=settings]')?.disabled");
            awaitJs(web,"(() => {window.confirm=()=>true;"
                    + "document.querySelector('[data-sync-group=settings]').checked=true;"
                    + "document.querySelector('#syncDownload').click();return true;})()");
            awaitJs(web,"document.querySelector('#ttl')?.textContent==='Aprender' && prefs.botName==='Cópia Ágil A35'"
                    + " && Object.keys(readSaved(SYNC_RECOVERY,null)?.values||{}).join()==='lcPrefs,lcv'");
            signInHosted(web);
            awaitJs(web,"(document.querySelector('#roomSync').click(),true)");
            awaitJs(web,"document.querySelector('[data-sync-group=settings]')?.disabled===true"
                    + " && !!document.querySelector('#syncDelete')");
            awaitJs(web,"(window.confirm=()=>true,document.querySelector('#syncDelete').click(),true)");
            awaitJs(web,"document.querySelector('[aria-label=Sincronização] .social-status')?.textContent==='Cópia apagada da conta.'");
            awaitJs(web,"(document.querySelector('[data-sync-group=settings]').checked=true,"
                    + "document.querySelector('#syncUpload').click(),true)");
            awaitJs(web,"document.querySelector('[aria-label=Sincronização] .social-status')?.textContent==='Cópia enviada.'");
            awaitJs(web,"(document.querySelector('[data-social-close]').click(),"
                    + "document.querySelector('#roomLogout').click(),(document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click()),"
                    + "!!document.querySelector('#syncUndo'))");
            awaitJs(web,"(window.confirm=()=>true,document.querySelector('#syncUndo').click(),true)");
            awaitJs(web,"document.querySelector('#ttl')?.textContent==='Aprender' && !localStorage.getItem(SYNC_RECOVERY)");
            awaitJs(web,"("+dataDigest+".then(digest=>window.lcAndroidSyncVerified="
                    + "[...new Uint8Array(digest)].join(',')==="+readProbe+".digest),true)");
            awaitJs(web,"window.lcAndroidSyncVerified===true","Preservação dos dados locais após a recuperação");
        } finally {
            awaitJs(web,"(() => {const probe="+readProbe+";if (!probe) return true;"
                    + "for (const [key,raw] of probe.settings) {"
                    + "if (localStorage.getItem(key)===raw) continue;"
                    + "if (raw===null) localStorage.removeItem(key);else localStorage.setItem(key,raw);}"
                    + "localStorage.removeItem(SYNC_RECOVERY);sessionStorage.removeItem('lcAndroidSyncProbe');return true;})()");
        }
    }

    private void checkHostedMatch(WebView web,boolean realtime) throws InterruptedException {
        String code=hostedCode();
        signInHosted(web);
        joinHostedRoom(web,code);
        awaitJs(web, "onlineRoom.room?.status==='playing' && onlineRoom.room.side==='b'");
        if (realtime) {
            awaitJs(web, "(() => {window.lcCspBlocked=new Set();"
                    + "addEventListener('securitypolicyviolation',event=>{"
                    + "if (event.effectiveDirective==='connect-src') lcCspBlocked.add(new URL(event.blockedURI).hostname);});"
                    + "const wrongHost='wss://example.invalid/realtime/v1/websocket';"
                    + "const wrongPath=onlineRoom.config.url.replace('https:','wss:')+'/lance-csp-check';"
                    + "for (const url of [wrongHost,wrongPath]) {try {new WebSocket(url);} catch (_) {}}"
                    + "return true;})()");
            awaitJs(web, "lcCspBlocked.has('example.invalid') && lcCspBlocked.has(new URL(onlineRoom.config.url).hostname)");
            awaitJs(web, "roomRealtime?.ready && !roomRealtime.dirty && !onlineRoom.pending && "
                    + "(clearTimeout(onlineRoom.poll),true)");
            signalRealtimeReady();
        }
        awaitJs(web, "onlineRoom.room?.moves[0]==='e2e4' && roomCanMove()");
        awaitJs(web, "(() => {"
                + "onlineRoom.session.expiresAt=0;"
                + "document.querySelector('[data-square=e7]').click();"
                + "document.querySelector('[data-square=e5]').click();return true;})()");
        awaitJs(web, "onlineRoom.room?.moves[1]==='e7e5' && onlineRoom.session.expiresAt>Date.now()");
        awaitJs(web, "onlineRoom.room?.result==='0-1' && onlineRoom.room.status==='over'");
        leaveHostedRoom(web);
    }

    private void joinHostedRoom(WebView web,String code) throws InterruptedException {
        awaitJs(web, "(() => {const form=document.querySelector('#roomJoin');"
                + "form.querySelector('#roomInput').value="+JSONObject.quote(code)+";"
                + "form.requestSubmit();return true;})()", "Entrada na sala descartável");
    }

    private void leaveHostedRoom(WebView web) throws InterruptedException {
        awaitJs(web, "(document.querySelector('#roomExit').click(), !onlineRoom.room)");
        awaitJs(web, "(document.querySelector('#roomLogout').click(), !onlineRoom.session)");
    }

    private void checkHostedRematch(WebView web) throws InterruptedException {
        String code=hostedCode();
        signInHosted(web);
        joinHostedRoom(web,code);
        awaitJs(web,"onlineRoom.room?.status==='playing' && onlineRoom.room.side==='b' && flip"
                + " && onlineRoom.room.moves.join()==='e2e4' && roomCanMove()");
        awaitJs(web,"(document.querySelector('[data-square=e7]').click(),document.querySelector('[data-square=e5]').click(),true)");
        awaitJs(web,"onlineRoom.room?.code==="+JSONObject.quote(code)+" && onlineRoom.room.result==='0-1'"
                + " && onlineRoom.room.rematch==='received'");
        awaitJs(web,"(document.querySelector('[data-room-action=rematchAccept]').click(),true)");
        awaitJs(web,"onlineRoom.room?.code!=="+JSONObject.quote(code)+" && onlineRoom.room?.status==='playing'"
                + " && onlineRoom.room.side==='w' && !flip && onlineRoom.room.pace==='blitz'"
                + " && onlineRoom.room.clock.b===180000 && onlineRoom.room.clock.w>170000"
                + " && onlineRoom.room.clock.w<=180000 && !onlineRoom.room.rated"
                + " && g.history().length===0 && roomCanMove()");
        awaitJs(web,"(document.querySelector('[data-square=d2]').click(),document.querySelector('[data-square=d4]').click(),true)");
        awaitJs(web,"onlineRoom.room?.result==='1-0' && onlineRoom.room.moves.join()==='d2d4,d7d5'");
        leaveHostedRoom(web);
    }

    private void checkHostedRankedRematch(WebView web) throws InterruptedException {
        String originalCode=JSONObject.quote(hostedCode());
        signInHosted(web);
        awaitJs(web,"onlineRoom.room?.code==="+originalCode+" && onlineRoom.room.rated && onlineRoom.room.status==='playing'");
        awaitJs(web,"(window.lcOriginalSide=onlineRoom.room.side, flip===(lcOriginalSide==='b'))");
        playHostedPawn(web,"e");
        awaitJs(web,"onlineRoom.room?.code==="+originalCode+" && onlineRoom.room.status==='over'"
                + " && onlineRoom.room.moves.join()==='e2e4,e7e5' && onlineRoom.room.rematch==='received'"
                + " && onlineRoom.room.result===(lcOriginalSide==='w'?'1-0':'0-1')");
        awaitJs(web,"(() => {const prefix=lcOriginalSide==='w'?'white':'black';"
                + "window.lcFirstRating=onlineRoom.room.ratings?.[prefix+'_after'];"
                + "return onlineRoom.room.ratings?.[prefix+'_before']===1500 && lcFirstRating>1500"
                + " && document.querySelector('#roomControls').textContent.includes('· '+lcFirstRating+' (+');})()");
        awaitJs(web,"(document.querySelector('[data-room-action=rematchAccept]').click(),true)");
        awaitJs(web,"onlineRoom.room?.code!=="+originalCode+" && onlineRoom.room?.status==='playing'"
                + " && onlineRoom.room.side!==lcOriginalSide && flip===(onlineRoom.room.side==='b')"
                + " && onlineRoom.room.rated && onlineRoom.room.pace==='blitz' && onlineRoom.room.increment_ms===2000"
                + " && onlineRoom.room.clock.b===180000 && onlineRoom.room.clock.w>170000"
                + " && onlineRoom.room.clock.w<=180000 && g.history().length===0");
        playHostedPawn(web,"d");
        awaitJs(web,"onlineRoom.room?.status==='over' && onlineRoom.room.moves.join()==='d2d4,d7d5'"
                + " && onlineRoom.room.result===(lcOriginalSide==='b'?'1-0':'0-1')");
        awaitJs(web,"(() => {const prefix=onlineRoom.room.side==='w'?'white':'black';"
                + "const after=onlineRoom.room.ratings?.[prefix+'_after'];"
                + "return onlineRoom.room.ratings?.[prefix+'_before']===lcFirstRating && after>lcFirstRating"
                + " && document.querySelector('#roomControls').textContent.includes('· '+after+' (+');})()");
        leaveHostedRoom(web);
    }

    private void playHostedPawn(WebView web,String file) throws InterruptedException {
        awaitJs(web,"roomCanMove()");
        awaitJs(web,"(() => {const white=onlineRoom.room.side==='w', file="+JSONObject.quote(file)+";"
                + "document.querySelector('[data-square='+file+(white?2:7)+']').click();"
                + "document.querySelector('[data-square='+file+(white?4:5)+']').click();return true;})()");
    }

    private static Method accessible(Class<?> type,String name,Class<?>... parameters) throws Exception {
        Method method=type.getDeclaredMethod(name,parameters);
        method.setAccessible(true);
        return method;
    }

    private void checkOnlineBridge() throws Exception {
        ClassLoader loader=getTargetContext().getClassLoader();
        String namespace="br.com.lancecerto.app.";
        Class<?> policy=Class.forName(namespace+"OnlinePolicy",true,loader);
        Class<?> relay=Class.forName(namespace+"NativeOnline",true,loader);
        Class<?> consumer=Class.forName(namespace+"NativeOnline$Result",true,loader);
        Constructor<?> configure=policy.getDeclaredConstructor(String.class,String.class,boolean.class,boolean.class);
        configure.setAccessible(true);
        Object config=configure.newInstance("https://testlance.supabase.co","sb_publishable_test_only_0000000000000",false,false);
        Object result=Proxy.newProxyInstance(loader,new Class<?>[]{consumer},(proxy,method,args)->null);
        Constructor<?> construct=relay.getDeclaredConstructor(policy,consumer);
        construct.setAccessible(true);
        Object bridge=construct.newInstance(config,result);
        Method begin=accessible(relay,"begin",int.class,String.class,String.class);
        Method append=accessible(relay,"append",int.class,String.class);
        Method cancel=accessible(relay,"cancel",int.class);
        Method commit=accessible(relay,"commit",int.class);
        try {
            String rooms="/functions/v1/rooms";
            if ((Boolean)begin.invoke(bridge,1,"https://wrong.example","")
                || (Boolean)begin.invoke(bridge,1,rooms,"incorrect")
                || (Boolean)begin.invoke(bridge,1,"/auth/v1/signup","")
                || !(Boolean)begin.invoke(bridge,1,rooms,"first.second.third")
                || (Boolean)begin.invoke(bridge,1,rooms,"first.second.third")) {
                throw new AssertionError("A validação de origem e de pedido falhou.");
            }
            if ((Boolean)append.invoke(bridge,1,"@")
                || (Boolean)append.invoke(bridge,1,Base64.getEncoder().encodeToString(new byte[3001]))
                || !(Boolean)append.invoke(bridge,1,"e30=")) {
                throw new AssertionError("A validação de blocos falhou.");
            }
            cancel.invoke(bridge,1);
            if ((Boolean)commit.invoke(bridge,1)) throw new AssertionError("Um pedido cancelado foi enviado.");
        } finally { accessible(relay,"close").invoke(bridge); }
    }

    private void checkUpdateProvider() throws Exception {
        String authority=getTargetContext().getPackageName()+".updates";
        ProviderInfo provider=getTargetContext().getPackageManager().resolveContentProvider(authority,0);
        if (provider==null || provider.exported || !provider.grantUriPermissions) {
            throw new AssertionError("Provedor de atualizações sem isolamento.");
        }
        ContentResolver resolver=getTargetContext().getContentResolver();
        String filename="verified-"+UUID.randomUUID()+".apk";
        File temp=new File(getTargetContext().getCacheDir(),filename);
        byte[] data={1,2,3};
        Files.write(temp.toPath(),data);
        try {
            Uri uri=Uri.parse("content://"+authority+"/"+filename);
            try (ParcelFileDescriptor fd=resolver.openFileDescriptor(uri,"r")) {
                if (fd==null || fd.getStatSize()!=data.length) throw new AssertionError("Leitura inválida.");
            }
            try (Cursor row=resolver.query(uri,new String[]{OpenableColumns.SIZE},null,null,null)) {
                if (row==null || !row.moveToFirst() || row.getLong(0)!=data.length) {
                    throw new AssertionError("Tamanho não informado ao instalador.");
                }
            }
            assertClosed(resolver,uri,"rw");
            assertClosed(resolver,Uri.parse("content://"+authority+"/../"+filename),"r");
            assertClosed(resolver,Uri.parse("content://"+authority+"/unverified.apk"),"r");
        } finally { temp.delete(); }
    }

    private void checkNativeUpdateLanguage(Activity app,WebView web) throws Exception {
        Field updatesField=app.getClass().getDeclaredField("updates");
        updatesField.setAccessible(true);
        awaitJs(web,"(() => {window.lcLanguagePrefs=localStorage.getItem('lcPrefs');window.lcOriginalLanguage=uiLanguage;"
                + "(document.querySelector('#appNav [data-t=more]').click(),document.querySelector('#moreSettings').click());return tab==='config';})()");
        try {
            for (String language:new String[]{"en","es"}) {
                awaitJs(web,"(() => {const choice=document.querySelector('[data-pref=language]');"
                        + "choice.value="+JSONObject.quote(language)+";choice.dispatchEvent(new Event('change'));"
                        + "document.querySelector('#androidUpdates').click();return document.documentElement.lang===choice.value;})()");
                AlertDialog dialog=awaitUpdateDialog(app,updatesField,language.equals("en")?"Updates":"Actualizaciones");
                runOnMainSync(dialog::dismiss);
            }
            Object updates=updatesField.get(app);
            Method begin=accessible(updates.getClass(),"begin",boolean.class);
            AtomicReference<Object> transfer=new AtomicReference<>();
            runOnMainSync(()->{
                try { transfer.set(begin.invoke(updates,true)); }
                catch (ReflectiveOperationException error) { throw new AssertionError(error); }
            });
            AlertDialog dialog=awaitUpdateDialog(app,updatesField,"Descargando el APK…");
            Object task=transfer.get();
            accessible(task.getClass(),"report",long.class,long.class).invoke(task,40L,100L);
            awaitUpdateDialog(app,updatesField,"Descargando el APK · 40%");
            byte[] data=new byte[40*1024];
            ByteArrayOutputStream output=new ByteArrayOutputStream();
            Method copy=accessible(updates.getClass(),"copy",InputStream.class,OutputStream.class,long.class,
                    boolean.class,task.getClass(),MessageDigest.class);
            copy.invoke(null,new ByteArrayInputStream(data),output,(long)data.length,true,task,MessageDigest.getInstance("SHA-256"));
            if (!java.util.Arrays.equals(data,output.toByteArray())) throw new AssertionError("Conteúdo copiado incorreto.");
            awaitUpdateDialog(app,updatesField,"Verificando el APK…");
            runOnMainSync(()->dialog.getButton(AlertDialog.BUTTON_NEGATIVE).performClick());
            Field cancelled=task.getClass().getDeclaredField("cancelled");
            cancelled.setAccessible(true);
            if (!cancelled.getBoolean(task)) throw new AssertionError("O botão não cancelou a operação.");
        } finally {
            awaitJs(web,"(() => {if (lcLanguagePrefs===null) localStorage.removeItem('lcPrefs');"
                    + "else localStorage.setItem('lcPrefs',lcLanguagePrefs);"
                    + "LanceFiles.setLanguage(lcOriginalLanguage);return true;})()");
        }
    }

    private AlertDialog awaitUpdateDialog(Activity app,Field updatesField,String label) {
        long deadline=SystemClock.uptimeMillis()+12000;
        AtomicReference<AlertDialog> visible=new AtomicReference<>();
        do {
            runOnMainSync(()->{
                try {
                    Object updates=updatesField.get(app);
                    if (updates==null) return;
                    Field dialogField=updates.getClass().getDeclaredField("dialog");
                    dialogField.setAccessible(true);
                    AlertDialog dialog=(AlertDialog)dialogField.get(updates);
                    if (dialog==null||!dialog.isShowing()) return;
                    ArrayList<View> matches=new ArrayList<>();
                    dialog.getWindow().getDecorView().findViewsWithText(matches,label,View.FIND_VIEWS_WITH_TEXT);
                    if (matches.stream().anyMatch(View::isShown)) visible.set(dialog);
                } catch (ReflectiveOperationException error) { throw new AssertionError(error); }
            });
            if (visible.get()!=null) return visible.get();
            SystemClock.sleep(100);
        } while (SystemClock.uptimeMillis()<deadline);
        throw new AssertionError("Texto nativo ausente: "+label);
    }

    private static void assertClosed(ContentResolver resolver, Uri uri, String mode) throws Exception {
        try (ParcelFileDescriptor descriptor=resolver.openFileDescriptor(uri,mode)) {
            if (descriptor!=null) throw new AssertionError("URI indevida concedeu acesso.");
        } catch (FileNotFoundException expected) { return; }
    }

    private void awaitRecoveryButton(Activity app) {
        long deadline = SystemClock.uptimeMillis() + 90_000;
        while (SystemClock.uptimeMillis() < deadline) {
            AtomicReference<Boolean> visible = new AtomicReference<>(false);
            runOnMainSync(() -> {
                ArrayList<View> links = new ArrayList<>();
                View root = app.getWindow().getDecorView();
                root.findViewsWithText(links, "Recarregar Lance Certo", View.FIND_VIEWS_WITH_TEXT);
                visible.set(links.stream().anyMatch(view -> view instanceof Button && view.isShown()));
            });
            if (visible.get()) return;
            SystemClock.sleep(500);
        }
        throw new AssertionError("Tela de recuperação não apareceu");
    }

    private void awaitJs(WebView web, String script) throws InterruptedException {
        awaitJs(web, script, script);
    }

    private void awaitJs(WebView web, String script, String condition) throws InterruptedException {
        long deadline = SystemClock.uptimeMillis() + 60_000;
        while (SystemClock.uptimeMillis() < deadline) {
            CountDownLatch returned = new CountDownLatch(1);
            AtomicReference<String> result = new AtomicReference<>();
            runOnMainSync(() -> web.evaluateJavascript(script, value -> {
                result.set(value);
                returned.countDown();
            }));
            if (returned.await(2, TimeUnit.SECONDS) && "true".equals(result.get())) return;
            SystemClock.sleep(200);
        }
        String inspect = "JSON.stringify({url:location.origin, ready:document.readyState, title:document.title,"
            + " heading:document.querySelector('#ttl')?.textContent, points:document.querySelectorAll('#board .sq').length,"
            + " maia:typeof maiaMove, board:typeof Chess, error:document.querySelector('#msg')?.textContent?.slice(0,120)"
            + ("history-migration".equals(mode) ? ", history:typeof historyReady, count:typeof H==='undefined'?null:H.length,"
                + " seeded:localStorage.getItem('lch')!==null, rating:typeof RT==='undefined'?null:RT.me,"
                + " status:document.querySelector('#historyWriteMessage')?.textContent" : "") + "})";
        CountDownLatch responded = new CountDownLatch(1);
        AtomicReference<String> diagnosis = new AtomicReference<>();
        runOnMainSync(() -> web.evaluateJavascript(inspect, value -> { diagnosis.set(value); responded.countDown(); }));
        responded.await(3, TimeUnit.SECONDS);
        throw new AssertionError("Condição não atingida: " + condition + " · " + diagnosis.get());
    }

    private static WebView findWebView(View view) {
        if (view instanceof WebView) return (WebView) view;
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) view;
            for (int i = 0; i < group.getChildCount(); i++) {
                WebView child = findWebView(group.getChildAt(i));
                if (child != null) return child;
            }
        }
        return null;
    }
}
