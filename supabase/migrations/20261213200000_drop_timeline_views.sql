-- views 清單已改為前端寫死，移除 site_settings.timeline.views 避免後台誤用殘留欄位
update site_settings
set value = value - 'views'
where key = 'timeline';
