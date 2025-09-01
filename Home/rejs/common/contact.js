var $form = $('#contact-us');
    var mailReg = /^[A-Za-z\d]+([-_.][A-Za-z\d]+)*@([A-Za-z\d]+[-.])+[A-Za-z\d]{2,9}$/
	var _url = '//api.pcbcart.com/file/upload',
        _form = $('<form enctype="multipart/form-data"></form>');
    
    $('.modal-default-btn, .modal-default-close').click(function(event) {
    	window.location.reload();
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

        ga && ga('send', 'event', 'form', 'submit', 'contact');
        if (typeof MCFX !== 'undefined') MCFX.Form.submit($('#contact-us').get(0))

    	$.post('https://api.pcbcart.com/contact', $('#contact-us').serialize(), function(data, textStatus, xhr) {
    		_this.removeClass('disabled').text('Submit');
    		if(data.status) {
    			$('.modal-mask').addClass('active');
    			$('html,body').animate({
    				scrollTop: 0
    			});
    		}
    	});
    })

    $form.find('input.req, textarea').blur(function(event) {
    	validateSingle(this);
    });

    $form.find('select').change(function(event) {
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
    					return result = false;
    				}
    			}
    			$(el).parents('.input-label').removeClass('err');
    		}
    	}

    	if($(el).is('select')) {
    		if($(el).find('option:selected').index() == 0) {
    			$(el).parents('.input-label').addClass('err');
    			result = false;
    		}else {
    			$(el).parents('.input-label').removeClass('err');
    		}
    	}

    	if($(el).is('textarea')) {
    		if(!$(el).val().trim().length) {
    			$(el).parents('.input-label').addClass('err');
    			result = false;
    		}else {
    			$(el).parents('.input-label').removeClass('err');
    		}
    	}
    }

    function validateFromValue() {

    	var result = true;

    	$form.find('input.req').each(function(i, el) {
    		if(!$(el).val().length) {
    			$(el).parents('.input-label').addClass('err');
    			result = false;
    		}else {
    			if($(el).attr('name') == 'email') {
    				if(!mailReg.test($(el).val())) {
    					$(el).parents('.input-label').addClass('err');
    					return result = false;
    				}
    			}
    			$(el).parents('.input-label').removeClass('err');
    		}
    	})

    	$form.find('select').each(function(i, el) {
    		if($(el).find('option:selected').index() == 0) {
    			$(el).parents('.input-label').addClass('err');
    			result = false;
    		}else {
    			$(el).parents('.input-label').removeClass('err');
    		}
    	})

    	$form.find('textarea').each(function(i, el) {
    		if(!$(el).val().trim().length) {
    			$(el).parents('.input-label').addClass('err');
    			result = false;
    		}else {
    			$(el).parents('.input-label').removeClass('err');
    		}
    	})

    	return result;
    }