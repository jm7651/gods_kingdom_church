// Google Cloud에서 Maps Embed API 및 사이트 주소로 제한한 브라우저 키를 입력하세요.
{
 const key = ''
 const address = encodeURIComponent('경기도 안산시 단원구 광덕동로 99')
 document.querySelector('#church-map').src = key
  ? 'https://www.google.com/maps/embed/v1/place?key='+encodeURIComponent(key)+'&language=ko&region=KR&q='+address
  : 'https://www.google.com/maps?hl=ko&z=17&output=embed&q='+address
}