
$(function(){
  var job = window.location.search.split('=')[1]
   $('input[name=job]').val(job) 

})

var $form = $('#join-us');
    var mailReg = /^[A-Za-z\d]+([-_.][A-Za-z\d]+)*@([A-Za-z\d]+[-.])+[A-Za-z\d]{2,9}$/
    var phoneReg = /^\d{0,25}$/
	var _url = '/file/upload',
        _form = $('<form enctype="multipart/form-data"></form>');
    
    $('.modal-default-close').click(function(event) {
   	  $('.modal-mask').addClass('active');
    });
    $('.modal-default-btn').click(function(event) {
    	window.location.href='https://www.pcbcart.com/'
    });

	$('.ipt').on('change', 'input[type="file"]', function(event) {
        event.preventDefault();
        var _this = $(this);
        var $p = $(this).parents('.fake-box');
        var ipt = $('<input type="file" />');
        var _realIpt = $(this).siblings('input[type="hidden"]');
        var _statusText = $(this).siblings('input[type="text"]');
        var _statusIco = $(this).siblings('.file-btn');
        var _iptClone = $.extend(true, {

        }, _this);                                    
        _iptClone.attr('name', 'download')
        _form
            .empty()
            .append(_iptClone)
            .ajaxSubmit({
                url: _url,
                type: 'POST',
                uploadProgress: function(event, position, total, percentComplete) {
                    _statusText.val('Upload progress:' + percentComplete + '%')
                },
                success: function(res) {
                    if (res.status) {
                        _realIpt.val(res.data);
                        _statusText.val('Upload success :' + res.info).removeClass('border-red');
                        _statusIco.text('').removeClass('ok false').addClass('ok');
                        $p.removeClass('err')
                    } else {
                        _realIpt.val('');
                        _statusText.val('Upload failed :' + res.info).addClass('border-red');
                        _statusIco.text('').removeClass('ok false').addClass('false');
                    }
                    $p.append(ipt);
                },
                error: function(err) {
                    _realIpt.val('');
                    _statusText.text('Upload error : The server is updating, please try again...').addClass('border-red');
                    _statusIco.text('+').removeClass('ok false');
                    $els.find('.fake-box').append(ipt);
                }
            })
    });

    $('.sub a').click(function(e) {
    	
    	var _this = $(this);
    	if(_this.hasClass('disabled')) return;

    	var result =validateFromValue();
    	if(!result) {
    		return $('html,body').animate({
    				scrollTop: 250
    			});
    	}

    	_this.addClass('disabled').text('Submiting...');

        ga && ga('send', 'event', 'form', 'submit', 'joinsub');
        if (typeof MCFX !== 'undefined') MCFX.Form.submit($('#join-us').get(0))

    	$.post('https://api.pcbcart.com/contact/joinSubmit', $('#join-us').serialize(), function(data, textStatus, xhr) {
    		_this.removeClass('disabled').text('Submit');
    		if(data.status) {
    			$('.modal-mask').addClass('active');
    			setTimeout(function(){
            window.location.href='https://www.pcbcart.com/'
          },3000)
    		}
    	});
    })

    $form.find('input.req').blur(function(event) {
    	validateSingle(this);
    });

 
    function validateSingle(el) {
    	if($(el).is('input')) {
    		if(!$(el).val().length) {
    			$(el).parents('.input-label').addClass('err');
    		}else {
    			if($(el).attr('name') == 'email') {
    				if(!mailReg.test($(el).val())) {
    					$(el).parents('.input-label').addClass('err');
    					 result = false;
    				}
    			}
    			if($(el).attr('name') == 'phone') {
          	if(!phoneReg.test($(el).val())) {
    					$(el).parents('.input-label').addClass('err');
    					 result = false;
    				}else{
              $(el).parents('.input-label').removeClass('err');
            }
    			}
    			$(el).parents('.input-label').removeClass('err');
    		}
    	}
    }

    function validateFromValue() {

    	var result = true;
    	$form.find('input.req').each(function(i, el) {
        if(!$(el).val().length) {
    			 $(el).parents('.input-label').addClass('err');
    			 $(el).parents('.fake-box').addClass('err');
    			result = false;
    		}else {
    			if($(el).attr('name') == 'email') {
    				if(!mailReg.test($(el).val())) {
    					$(el).parents('.input-label').addClass('err');
    					 result = false;
    				}else{
               $(el).parents('.input-label').removeClass('err');
            }
    			}
    			if($(el).attr('name') == 'phone') {
    				if(!phoneReg.test($(el).val())) {
    					$(el).parents('.input-label').addClass('err');
    					 result = false;
    				}else{
              $(el).parents('.input-label').removeClass('err');
            }
    			}               
          $(el).parents('.fake-box').removeClass('err');
    		}
    	})


    	
    	return result;
    }