package Koha::Plugin::HKS3::FrameworkEditor;
# This program is free software: you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by
# the Free Software Foundation, either version 3 of the License, or
# (at your option) any later version.
#
# This program is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
# GNU General Public License for more details.
#
# You should have received a copy of the GNU General Public License
# along with this program.  If not, see <http://www.gnu.org/licenses/>.
#
# This program comes with ABSOLUTELY NO WARRANTY;

use Modern::Perl;
use utf8;
use base qw(Koha::Plugins::Base);
use Mojo::JSON qw(decode_json encode_json);

our $VERSION = "0.0.5";

our $metadata = {
    name            => 'Framework Editor',
    author          => 'HKS3 Tadeusz Sośnierz',
    description     => 'Edit MARC frameworks en masse',
    date_authored   => '2026-08-04',
    date_updated    => '2026-12-10',
    minimum_version => '24.11',
    maximum_version => undef,
    version         => $VERSION,
};

sub new {
    my ( $class, $args ) = @_;
    
    $args->{metadata} = $metadata;
    $args->{metadata}{class} = $class;

    my $self = $class->SUPER::new($args);
    return $self;
}

sub api_namespace { 'hks3_framework_editor' }
sub api_routes {
    my ( $self, $args ) = @_;

    my $spec_str = $self->mbf_read('openapi.json');
    my $spec     = decode_json($spec_str);

    return $spec;
}

sub static_routes {
    my ( $self ) = @_;
    my $spec_str = $self->mbf_read('static.json');
    my $spec     = decode_json($spec_str);
    return $spec;
}

sub tool {
    my ( $self ) = @_;
    my $template = $self->get_template({ file => 'tool.tt' });
    $self->output_html($template->output);
}

1;
