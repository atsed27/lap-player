use gtk::glib;
use gtk::prelude::*;
use libmpv2::render::RenderContext;
use shared_library::dynamic_library::DynamicLibrary;
use std::cell::RefCell;
use std::ffi::c_void;
use std::ptr;
use std::rc::Rc;
use std::sync::Once;

static GL_INIT: Once = Once::new();

fn initialize_opengl() {
    GL_INIT.call_once(|| {
        let library = DynamicLibrary::open(None).expect("Failed to open process symbols");

        epoxy::load_with(|symbol| unsafe {
            match library.symbol::<c_void>(symbol) {
                Ok(pointer) => pointer as *const _,
                Err(_) => ptr::null(),
            }
        });

        gl::load_with(epoxy::get_proc_addr);
    });
}

pub struct NativeVideo {
    pub overlay: gtk::Overlay,
    pub gl_area: gtk::GLArea,
}

impl NativeVideo {
    pub fn new<F>(create_context: F) -> Self
    where
        F: Fn() -> Result<RenderContext, String> + 'static,
    {
        let overlay = gtk::Overlay::new();
        let gl_area = gtk::GLArea::new();

        gl_area.set_hexpand(true);
        gl_area.set_vexpand(true);
        gl_area.set_auto_render(true);

        let render_context: Rc<RefCell<Option<RenderContext>>> = Rc::new(RefCell::new(None));

        let slot = render_context.clone();
        gl_area.connect_realize(move |area| {
            area.make_current();
            if let Some(error) = area.error() {
                eprintln!("GLArea error: {error}");
                return;
            }
            initialize_opengl();

            match create_context() {
                Ok(mut context) => {
                    let weak_area = glib::SendWeakRef::from(area.downgrade());
                    context.set_update_callback(move || {
                        let weak_area = weak_area.clone();
                        glib::idle_add_full(glib::Priority::DEFAULT, move || {
                            if let Some(area) = weak_area.upgrade() {
                                area.queue_render();
                            }
                            glib::ControlFlow::Break
                        });
                    });
                    *slot.borrow_mut() = Some(context);
                }
                Err(error) => eprintln!("Failed to create mpv render context: {error}"),
            }
        });

        let slot = render_context.clone();
        gl_area.connect_unrealize(move |area| {
            area.make_current();
            slot.borrow_mut().take();
        });

        gl_area.connect_render(move |area, _| {
            if let Some(context) = render_context.borrow().as_ref() {
                let mut fbo = 0;
                unsafe { gl::GetIntegerv(gl::DRAW_FRAMEBUFFER_BINDING, &mut fbo) };

                let scale = area.scale_factor();
                let width = area.allocated_width() * scale;
                let height = area.allocated_height() * scale;

                if let Err(error) = context.render::<()>(fbo, width, height, true) {
                    eprintln!("Failed to render video: {error}");
                }
            }

            glib::Propagation::Stop
        });

        overlay.add(&gl_area);

        Self { overlay, gl_area }
    }
}
