const locales=["en","de","es","fr","pt","ru","ja","ko"];
const languageNames=["English","Deutsch","Español","Français","Português","Русский","日本語","한국어"];
const topicKeys=["kurulum","bugun","profil","cocuk","cocuktan","calisma","gunluk","uyku","takvim","havuz","hediye","oyun","web","odul","yanlis","banka","aktar","kutuphane","gorev","ders","odak","sinav","oturum","esle","gonder","mesaj","ortak","kumanda","rapor","bildirim","pin","koruma","gorunum","yedek","destek","abonelik","paylasim","tv","tvayar","aile"];
const titles=[
"Set up a device|Check time left|Edit profiles|Child screen and lock messages|Review tasks and reply|Study, practise and start focus|Set daily and weekly limits|Set bedtime and morning unlock|Plan holidays and guest access|Save unused minutes|Give extra time|Limit apps and games|Filter websites|Earn time by answering questions|Adjust quiz timing and penalties|Add your own questions|Import files and question packs|Manage lessons and topics|Assign tasks and books|Plan revision|Configure focus rewards|Prepare a practice exam|Take an exam and see results|Pair family devices|Send time or homework|Message or lock a device|Shared screen and family games|Use the phone as a controller|Check usage and history|Review alerts and messages|Change or recover a PIN|Check protection and permissions|Change language and accessibility|Back up and restore|Report a problem|Manage a subscription|Share a phone with a child|Set TV hours|Set up a TV and remote|Family agreement and league",
"Gerät einrichten|Restzeit prüfen|Profile bearbeiten|Kinderansicht und Sperre|Aufgaben und Antworten|Üben und Fokus starten|Tages- und Wochenlimits|Schlafenszeit und Freigabe|Ferien und Gäste|Minuten ansparen|Zusatzzeit geben|Apps und Spiele begrenzen|Webseiten filtern|Zeit mit Fragen verdienen|Fragezeit und Fehler|Eigene Fragen erstellen|Aufgaben importieren|Lerninhalte verwalten|Aufgaben und Bücher zuweisen|Lernplan|Fokusprämien|Probeprüfung erstellen|Prüfung und Ergebnisse|Geräte koppeln|Zeit oder Aufgaben senden|Nachrichten und Sperre|Familien­spiele|Handy als Controller|Nutzungsverlauf|Meldungen lesen|PIN ändern oder zurücksetzen|Schutz und Berechtigungen|Sprache und Bedienungshilfen|Sichern und wiederherstellen|Problem melden|Abo verwalten|Handy gemeinsam nutzen|Fernsehzeiten|Fernseher und Fernbedienung|Familienvereinbarung und Liga",
"Configurar un dispositivo|Consultar el tiempo restante|Editar perfiles|Pantalla infantil y bloqueo|Tareas y respuestas|Estudiar y empezar a concentrarse|Límites diarios y semanales|Hora de dormir y desbloqueo|Vacaciones e invitados|Acumular minutos|Dar tiempo extra|Limitar aplicaciones y juegos|Filtrar sitios web|Ganar tiempo con preguntas|Duración y errores|Añadir preguntas|Importar preguntas|Organizar lecciones|Asignar tareas y libros|Plan de estudio|Premios por concentración|Preparar un simulacro|Examen y resultados|Vincular dispositivos|Enviar tiempo o tareas|Mensajes y bloqueo|Juegos en familia|Móvil como mando|Historial de uso|Avisos y mensajes|Cambiar o recuperar el PIN|Protección y permisos|Idioma y accesibilidad|Copia y restauración|Informar de un problema|Gestionar la suscripción|Compartir el móvil|Horarios de televisión|Configurar la TV y el mando|Acuerdo y liga familiar",
"Configurer un appareil|Consulter le temps restant|Modifier les profils|Écran enfant et verrouillage|Tâches et réponses|Étudier et se concentrer|Limites par jour et par semaine|Coucher et déverrouillage|Vacances et invités|Cumuler les minutes|Accorder du temps|Limiter les jeux et applis|Filtrer les sites|Gagner du temps avec les questions|Durée et erreurs|Créer des questions|Importer des questions|Organiser les cours|Attribuer des tâches et des livres|Planning de révision|Récompenses de concentration|Préparer un examen blanc|Examen et résultats|Associer les appareils|Envoyer du temps ou des devoirs|Messages et verrouillage|Jeux en famille|Téléphone comme manette|Historique d’utilisation|Alertes et messages|Modifier ou récupérer le PIN|Protection et autorisations|Langue et accessibilité|Sauvegarder et restaurer|Signaler un problème|Gérer l’abonnement|Partager le téléphone|Horaires de télévision|Configurer la TV et la télécommande|Accord et ligue familiale",
"Configurar dispositivo|Ver tempo restante|Editar perfis|Tela da criança e bloqueio|Tarefas e respostas|Estudar e iniciar o foco|Limites diários e semanais|Hora de dormir e desbloqueio|Férias e visitas|Acumular minutos|Dar tempo extra|Limitar jogos e apps|Filtrar sites|Ganhar tempo com perguntas|Duração e erros|Criar perguntas|Importar perguntas|Organizar aulas|Atribuir tarefas e livros|Plano de estudos|Recompensas por foco|Preparar simulado|Prova e resultados|Parear dispositivos|Enviar tempo ou tarefas|Mensagens e bloqueio|Jogos em família|Usar celular como controle|Histórico de uso|Alertas e mensagens|Alterar ou recuperar o PIN|Proteção e permissões|Idioma e acessibilidade|Backup e restauração|Relatar problema|Gerenciar assinatura|Compartilhar celular|Horários de TV|Configurar TV e controle|Acordo e liga da família",
"Настройка устройства|Оставшееся время|Профили|Экран ребёнка и блокировка|Задания и ответы|Учёба и концентрация|Лимиты на день и неделю|Сон и утренняя разблокировка|Каникулы и гости|Копилка минут|Добавить время|Ограничить игры и приложения|Фильтр сайтов|Получить время за ответы|Время и ошибки|Добавить вопросы|Импорт вопросов|Управление уроками|Назначить задания и книги|План занятий|Награды за концентрацию|Пробный экзамен|Экзамен и результаты|Сопряжение устройств|Отправить время или задание|Сообщения и блокировка|Семейные игры|Телефон как пульт|История использования|Уведомления|Изменить или восстановить PIN|Защита и разрешения|Язык и специальные возможности|Резервная копия и восстановление|Сообщить о проблеме|Управление подпиской|Общий телефон|Расписание ТВ|Настройка ТВ и пульта|Семейное соглашение и лига",
"端末の初期設定|残り時間を確認|プロフィールを編集|子ども用画面とロック|課題と返事|学習と集中の開始|1日・1週間の上限|就寝時刻と朝の解除|休暇とゲスト|未使用時間の繰り越し|時間を追加|ゲームとアプリの制限|ウェブフィルター|問題を解いて時間を獲得|制限時間と誤答|問題を作成|問題を読み込む|教材を管理|課題と読書の設定|学習計画|集中のごほうび|模試を作成|受験と結果|端末をペアリング|時間や課題を送る|メッセージとロック|家族ゲーム|スマホをコントローラーにする|利用履歴|通知|PINの変更と復旧|保護と権限|言語とユーザー補助|バックアップと復元|問題を報告|定期購入の管理|スマホの共有|テレビの利用時間|テレビとリモコンの設定|家族の約束とリーグ",
"기기 설정|남은 시간 확인|프로필 수정|자녀 화면과 잠금|과제와 답변|학습 및 집중 시작|일일 및 주간 제한|취침 시간과 잠금 해제|방학 및 손님|남은 시간 적립|시간 추가|게임 및 앱 제한|웹 필터|문제 풀이로 시간 얻기|제한 시간과 오답|문제 만들기|문제 가져오기|학습 자료 관리|과제 및 독서 지정|학습 계획|집중 보상|모의시험 만들기|시험과 결과|기기 연결|시간 또는 과제 보내기|메시지와 잠금|가족 게임|휴대폰을 컨트롤러로 사용|사용 기록|알림|PIN 변경 및 복구|보호 및 권한|언어와 접근성|백업 및 복원|문제 신고|구독 관리|휴대폰 공유|TV 사용 시간|TV와 리모컨 설정|가족 약속과 리그"
];
const copy=[
"Visual guide|Choose a topic or search for a button. The orange frame shows where to tap. Screens and some labels are in Turkish.|Search settings|Topic|Screen|Enlarge|Zoom in|Full screen|Previous|Next|Close|No results|Detailed steps in Turkish|Manage or cancel on Google Play|Language",
"Bildanleitung|Wähle ein Thema oder suche eine Taste. Der orange Rahmen zeigt, wo du tippen musst. Bilder und einige Beschriftungen sind auf Türkisch.|Einstellungen suchen|Thema|Bild|Vergrößern|Heranzoomen|Ganzes Bild|Zurück|Weiter|Schließen|Keine Treffer|Ausführliche Schritte auf Türkisch|Bei Google Play verwalten oder kündigen|Sprache",
"Guía visual|Elige un tema o busca un botón. El marco naranja indica dónde tocar. Las imágenes y algunas etiquetas están en turco.|Buscar ajustes|Tema|Pantalla|Ampliar|Acercar|Pantalla completa|Anterior|Siguiente|Cerrar|Sin resultados|Pasos detallados en turco|Gestionar o cancelar en Google Play|Idioma",
"Guide visuel|Choisissez un sujet ou recherchez un bouton. Le cadre orange indique où appuyer. Les écrans et certains libellés sont en turc.|Rechercher un réglage|Sujet|Écran|Agrandir|Zoomer|Écran entier|Précédent|Suivant|Fermer|Aucun résultat|Étapes détaillées en turc|Gérer ou résilier sur Google Play|Langue",
"Guia visual|Escolha um assunto ou procure um botão. A moldura laranja indica onde tocar. As telas e alguns nomes estão em turco.|Buscar configurações|Assunto|Tela|Ampliar|Aproximar|Tela inteira|Anterior|Próximo|Fechar|Nenhum resultado|Passos detalhados em turco|Gerenciar ou cancelar no Google Play|Idioma",
"Наглядное руководство|Выберите тему или найдите кнопку. Оранжевая рамка показывает, куда нажать. Экраны и часть подписей на турецком языке.|Поиск настроек|Тема|Экран|Увеличить|Приблизить|Весь экран|Назад|Далее|Закрыть|Ничего не найдено|Подробные инструкции на турецком|Управление и отмена в Google Play|Язык",
"画像ガイド|項目を選ぶかボタンを検索してください。オレンジ色の枠が操作する場所です。画面と一部の名称はトルコ語です。|設定を検索|項目|画面|拡大|ズーム|全体表示|前へ|次へ|閉じる|該当なし|トルコ語の詳しい手順|Google Play で管理または解約|言語",
"화면 안내|주제를 선택하거나 버튼을 검색하세요. 주황색 테두리는 누를 위치입니다. 화면과 일부 이름은 튀르키예어로 표시됩니다.|설정 검색|주제|화면|크게 보기|확대|전체 화면|이전|다음|닫기|결과 없음|튀르키예어 상세 설명|Google Play에서 관리 또는 취소|언어"
];
const lang=new URLSearchParams(location.search).get('lang');
const loc=Math.max(0,locales.indexOf(lang)), code=locales[loc];
const words=copy[loc].split('|'), names=titles[loc].split('|');
const topicName=id=>names[topicKeys.indexOf(id)] || id;
const fold=s=>s.toLocaleLowerCase(code).normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').trim();
const icon=()=>'<span aria-hidden="true">⤢</span>';
const byId=id=>document.getElementById(id);
const query=byId('query'), topics=byId('topics-local'), devices=byId('devices');
const generic=Object.fromEntries([["Son 7 gün","Last 7 days","Letzte 7 Tage","Últimos 7 días","7 derniers jours","Últimos 7 dias","Последние 7 дней","過去7日間","지난 7일"],["Tarih ve saat","Date and time","Datum und Uhrzeit","Fecha y hora","Date et heure","Data e hora","Дата и время","日時","날짜 및 시간"],["Süreyi azalt","Reduce time","Zeit kürzen","Reducir tiempo","Réduire le temps","Reduzir tempo","Уменьшить время","時間を減らす","시간 줄이기"],["Süreyi artır","Increase time","Zeit erhöhen","Aumentar tiempo","Augmenter le temps","Aumentar tempo","Увеличить время","時間を増やす","시간 늘리기"],["Yedek parolası","Backup password","Sicherungspasswort","Contraseña de la copia","Mot de passe de sauvegarde","Senha do backup","Пароль резервной копии","バックアップのパスワード","백업 비밀번호"],["Azalt","Decrease","Verringern","Reducir","Diminuer","Reduzir","Уменьшить","減らす","줄이기"],["Artır","Increase","Erhöhen","Aumentar","Augmenter","Aumentar","Увеличить","増やす","늘리기"],["Gereken doğru sayısı","Correct answers needed","Nötige richtige Antworten","Aciertos necesarios","Bonnes réponses requises","Acertos necessários","Нужно верных ответов","必要な正解数","필요한 정답 수"],["Son rakamı sil","Delete last digit","Letzte Ziffer löschen","Borrar último dígito","Effacer le dernier chiffre","Apagar último dígito","Удалить последнюю цифру","最後の数字を消す","마지막 숫자 지우기"],["Eksi","Minus","Minus","Menos","Moins","Menos","Минус","マイナス","빼기"],["Artı","Plus","Plus","Más","Plus","Mais","Плюс","プラス","더하기"]].map(([key,...row])=>[key,row]));
function label(os,value){
  const literal=guideLabels[os][value]?.[loc] || generic[value]?.[loc];
  if(literal) return literal;
  if(value.includes(' · '))return value.split(' · ').map(s=>label(os,s)).join(' · ');
  return value.replace(/(\d+)\. sınıf/g, ['Grade $1','Klasse $1','Curso $1','Classe $1','Ano $1','$1 класс','$1年生','$1학년'][loc])
    .replace(/(\d+) soru/g, ['$1 questions','$1 Fragen','$1 preguntas','$1 questions','$1 perguntas','Вопросы ($1)','$1問','$1문제'][loc])
    .replace(/(\d+) dk/g, ['$1 min','$1 Min.','$1 min','$1 min','$1 min','$1 мин','$1分','$1분'][loc]);
}
let os='win', current='gunluk';
function localize(container,topic,route,point,index,large,zoom){
  const q=s=>container.querySelector(s), pin=route.points[point];
  const title=topicName(topic), name=label(os,pin.label);
  const titleOf=(r,i)=>words[4]+' '+(i+1)+' · '+label(os,r.points[0].label);
  const list=pictureGuide.maps[os][topic];
  q('.pv-type').textContent=words[4]+' '+(index+1)+' / '+list.length;
  q('.pv-heading strong').textContent=title;
  q('.pv-action strong').textContent=(point+1)+'. '+name;
  q('.pv-help p').textContent=name===pin.label ? title : 'TR · '+pin.label;
  const tool=words[!large ? 5 : zoom ? 7 : 6];
  q('.pv-zoom').textContent='⤢ '+tool;
  q('img').alt=title+' · '+name;
  for(const [selector,aria] of [['.pv',title],['.pv-select',words[4]],['.pv-picture',name+' · '+tool],
      ['.pv-index',words[4]],['.pv-x',words[10]],['[data-action=back]',words[8]],['[data-action=next]',words[9]]]){
    q(selector)?.setAttribute('aria-label',aria);
  }
  container.querySelectorAll('option').forEach((o,i)=>o.textContent=titleOf(list[i],i));
  container.querySelectorAll('.pv-item').forEach((b,i)=>b.lastChild.textContent=label(os,route.points[i].label));
  const link=byId('detail');
  link.href='./#kilavuz/'+os+'/'+topic+'/0/'+(index+1)+'/'+(point+1);
  link.textContent=words[12]+' →';
  link.hidden=false;
}
globalThis.localGuide=localize;
document.documentElement.lang=code;
byId('home').href='/'+code+'/';
byId('language').setAttribute('aria-label',words[14]);
byId('language').append(new Option('Türkçe','tr'));
locales.forEach((v,i)=>byId('language').append(new Option(languageNames[i],v,false,v===code)));
byId('language').onchange=e=>{
  location.href=(e.target.value==='tr'?'./':'guide.html?lang='+e.target.value)+'#kilavuz/'+os+'/'+current;
};
document.title='AliKa · '+words[0];
byId('title').textContent=words[0];
byId('intro').textContent=words[1];
query.placeholder=words[2];query.setAttribute('aria-label',words[2]);
byId('topicLabel').textContent=words[3];
byId('picture-view').setAttribute('aria-label',words[0]);
byId('billing').textContent=words[13]+' ↗';
function render(search=false){
  const term=fold(query.value),hits=[];
  const topicsMap=pictureGuide.maps[os];
  for(const id of topicKeys.filter(k=>topicsMap[k])){
    if(!term||fold(topicName(id)).includes(term)){hits.push({id});continue;}
    topicsMap[id].forEach((r,screen)=>r.points.forEach((p,pin)=>{
      const name=label(os,p.label);
      if(fold(name).includes(term)||fold(p.label).includes(term))hits.push({id,name,screen,pin});
    }));
  }
  topics.replaceChildren(...hits.map((h,i)=>new Option(topicName(h.id)+(h.name?' · '+h.name+' ('+(h.screen+1)+')':''),i)));
  if(!hits.length){
    topics.add(new Option(words[11],''));
    byId('picture-guide').replaceChildren();byId('detail').hidden=true;byId('billing').hidden=true;
    return;
  }
  function select(hit){
    current=hit.id;
    byId('billing').hidden=current!=='abonelik';
    const step=Number(Object.keys(guideTargets[os][current])[0]);
    attachPictureGuide(os,current,{number:step},'',true,hit);
    history.replaceState(null,'','#kilavuz/'+os+'/'+current);
  }
  topics.onchange=()=>select(hits[topics.selectedIndex]);
  const index=search?0:Math.max(0,hits.findIndex(h=>h.id===current));
  topics.selectedIndex=index;select(hits[index]);
}
function restoreLocal(){
  const [,device,id]=location.hash.split('/');
  os=devices.value=device==='and'?'and':'win';
  current=Object.hasOwn(pictureGuide.maps[os],id)?id:'gunluk';query.value='';render();
}
devices.onchange=()=>{os=devices.value;render()};
query.oninput=()=>render(true);
window.addEventListener('hashchange',restoreLocal);
restoreLocal();
