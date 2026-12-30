/**
 * 손님 톡 테스트 신청폼 만들기
 * script.google.com 새 프로젝트에 전부 붙여넣고 createForm 을 실행하세요.
 * 끝나면 실행 로그에 주소가 나옵니다.
 */

/* ───── 실행 전에 확인할 것 ───── */
const SETTINGS = {
  serviceName: '딱플',
  formTitle: '우리 상품 콘텐츠 방향 신청',
  // 개인정보 동의 문구에 그대로 들어갑니다. 실제로 지킬 기간으로 바꿔 주세요.
  keepPeriod: '신청일로부터 3개월'
};

// 테스트 페이지의 결과 이름과 같아야 합니다.
const TYPES = ['주문표 사장', '재고 사장', '기준 사장', '대안 사장'];

function createForm() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('FORM_ID')) {
    console.log('이미 만든 폼이 있어서 새로 만들지 않았어요. 하나 더 만들려면 forgetForm 을 먼저 실행하세요.');
    showLinks();
    return;
  }

  const form = FormApp.create(SETTINGS.formTitle);
  props.setProperty('FORM_ID', form.getId());

  form.setTitle(SETTINGS.formTitle)
    .setDescription('손님 톡 테스트, 재미있게 하셨나요?\n우리 상품을 어떤 장면과 말로 소개하면 좋을지 같이 찾아볼게요.\n\n' + SETTINGS.serviceName)
    .setProgressBar(true)
    .setAllowResponseEdits(false)
    .setConfirmationMessage('신청이 접수됐어요. 남겨주신 연락처로 연락드릴게요.');

  // 1쪽: 테스트 결과와 상품
  const type = form.addMultipleChoiceItem();
  type.setTitle('테스트에서 어떤 사장님이 나왔나요?')
    .setChoiceValues(TYPES.concat('아직 안 해봤어요'))
    .setRequired(true);
  props.setProperty('TYPE_ITEM_ID', String(type.getId()));

  form.addTextItem()
    .setTitle('가게나 브랜드 이름을 알려주세요.')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('어떤 상품을 소개하고 싶으세요?')
    .setHelpText('예: 답례품으로 많이 찾는 수제 쿠키 세트')
    .setRequired(true);

  form.addTextItem()
    .setTitle('상품을 볼 수 있는 링크가 있나요?')
    .setHelpText('스마트스토어, 인스타그램, 홈페이지 모두 좋아요. 없으면 비워두세요.');

  // 2쪽: 콘텐츠 방향을 잡는 데 필요한 이야기
  form.addPageBreakItem().setTitle('손님과 콘텐츠 이야기');

  form.addParagraphTextItem()
    .setTitle('손님이 톡으로 자주 하는 말은 뭐예요?')
    .setHelpText('예: “선물용인데 포장도 바꿔주실 수 있어요?” 떠오르는 대로 적어주세요.');

  form.addCheckboxItem()
    .setTitle('지금 상품을 어디에 소개하고 있나요?')
    .setChoiceValues(['인스타그램', '블로그', '스마트스토어 등 쇼핑몰', '유튜브·틱톡', '아직 안 하고 있어요'])
    .showOtherOption(true)
    .setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('콘텐츠를 만들 때 가장 막히는 건 뭐예요?')
    .setChoiceValues(['무슨 이야기를 할지 모르겠어요', '사진이나 영상 찍기가 어려워요', '글이나 문구 쓰기가 어려워요', '만들 시간이 없어요', '올려도 반응이 없어요'])
    .showOtherOption(true)
    .setRequired(true);

  // 3쪽: 연락처와 동의
  form.addPageBreakItem().setTitle('연락받으실 곳');

  form.addTextItem()
    .setTitle('어떻게 불러드리면 될까요?')
    .setHelpText('이름이나 닉네임')
    .setRequired(true);

  form.addTextItem()
    .setTitle('연락받을 이메일을 적어주세요.')
    .setValidation(FormApp.createTextValidation()
      .setHelpText('이메일 주소를 다시 확인해 주세요.')
      .requireTextIsEmail()
      .build())
    .setRequired(true);

  form.addCheckboxItem()
    .setTitle('개인정보 수집·이용에 동의해 주세요.')
    .setHelpText(
      '· 모으는 곳: ' + SETTINGS.serviceName + '\n' +
      '· 모으는 정보: 이름(닉네임), 이메일, 가게·브랜드 이름, 신청 내용\n' +
      '· 쓰는 곳: 콘텐츠 방향 안내와 신청 관련 연락\n' +
      '· 보관 기간: ' + SETTINGS.keepPeriod + ', 이후 삭제\n' +
      '· 동의하지 않을 수 있지만, 그 경우 신청을 받을 수 없어요.')
    .setChoiceValues(['동의합니다'])
    .setRequired(true);

  // 응답을 모을 스프레드시트 연결
  const sheet = SpreadsheetApp.create(SETTINGS.formTitle + ' (응답)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  props.setProperty('SHEET_URL', sheet.getUrl());

  showLinks();
}

/** 만들어 둔 폼의 주소를 다시 보여줍니다. */
function showLinks() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FORM_ID');
  if (!id) { console.log('아직 만든 폼이 없어요. createForm 을 실행하세요.'); return; }

  const form = FormApp.openById(id);
  console.log('① 신청폼 주소 (손님용): ' + form.getPublishedUrl());
  console.log('② 폼 고치기 (나만 보기): ' + form.getEditUrl());
  console.log('③ 응답 시트 (나만 보기): ' + props.getProperty('SHEET_URL'));

  const item = form.getItemById(Number(props.getProperty('TYPE_ITEM_ID')));
  if (item) {
    const answer = item.asMultipleChoiceItem().createResponse(TYPES[0]);
    console.log('④ 결과가 미리 선택된 주소: ' + form.createResponse().withItemResponse(answer).toPrefilledUrl());
  }
}

/** 새 폼을 하나 더 만들고 싶을 때만 실행합니다. 이미 만든 폼과 응답은 지워지지 않습니다. */
function forgetForm() {
  PropertiesService.getScriptProperties().deleteAllProperties();
  console.log('이제 createForm 을 실행하면 새 폼이 만들어져요.');
}
